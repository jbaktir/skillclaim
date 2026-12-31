import { armOf } from "./runner.js";
import { pairedBootstrapCI } from "./stats.js";
import type {
  Arm,
  ClaimDef,
  ClaimMetric,
  ClaimResult,
  ClaimTest,
  ClaimVerdict,
  DiffStats,
  MetricStats,
  Results,
  RunResult,
  Summary,
} from "./types.js";

export const MIN_PAIRS = 6;
export const MIN_TASKS_PER_CLAIM = 3;

function round(value: number, digits = 6): number {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
}

function roundOrNull(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? round(value) : null;
}

function filteredStats(summary: Summary, metric: "passRateWith" | "passRateWithout" | "passRateDiff", tasks: string[] | undefined, usePlacebo: boolean): number | null {
  const restrict = tasks && tasks.length > 0;
  let aPass: number;
  let bPass: number;
  let pairs: number;
  if (restrict) {
    const rows = summary.perTask.filter((t) => tasks.includes(t.taskId));
    if (rows.length === 0) return null;
    aPass = rows.reduce((s, t) => s + t.withPass, 0);
    if (usePlacebo) {
      if (rows.some((t) => !t.skillVsPlacebo)) return null;
      bPass = rows.reduce((s, t) => s + (t.skillVsPlacebo?.bPass ?? 0), 0);
    } else {
      bPass = rows.reduce((s, t) => s + t.withoutPass, 0);
    }
    pairs = rows.reduce((s, t) => s + t.pairs, 0);
  } else if (usePlacebo) {
    const vs = summary.placebo?.skillVsPlacebo;
    if (!vs) return null;
    aPass = vs.aPass;
    bPass = vs.bPass;
    pairs = vs.pairs;
  } else {
    aPass = summary.passes.withSkill;
    bPass = summary.passes.withoutSkill;
    pairs = summary.pairs;
  }
  if (pairs === 0) return null;
  if (metric === "passRateWith") return round(aPass / pairs);
  if (metric === "passRateWithout") return round(bPass / pairs);
  return round((aPass - bPass) / pairs);
}

function metricStat(summary: Summary, metric: Exclude<ClaimMetric, "passRateWith" | "passRateWithout" | "passRateDiff">, usePlacebo: boolean): MetricStats | null {
  const m = usePlacebo && summary.placebo ? summary.placebo.metrics : summary.metrics;
  if (metric === "tokensOutReductionPct") return m.tokensOut;
  if (metric === "tokensInReductionPct") return m.tokensIn;
  if (metric === "wallTimeReductionPct") return m.durationMs;
  return m.costUsd;
}

/**
 * Measure one claim metric from a summary (legacy path, edition 1 results).
 */
export function measureClaim(metric: ClaimMetric, summary: Summary, tasks?: string[], baseline?: "placebo" | "none"): number | null {
  const usePlacebo = baseline !== "none" && summary.placebo !== null;
  if (metric === "passRateWith" || metric === "passRateWithout" || metric === "passRateDiff") {
    return filteredStats(summary, metric, tasks, usePlacebo);
  }
  const stat = metricStat(summary, metric, usePlacebo);
  if (!stat || stat.withoutMean <= 0) return null;
  const reduction = ((stat.withoutMean - stat.withMean) / stat.withoutMean) * 100;
  return round(reduction, 2);
}

function meets(test: ClaimTest, observed: number | null): boolean {
  if (observed === null) return false;
  const target = test.expected;
  const tol = test.tolerance ?? 0;
  if (test.op === ">=") return observed >= target - tol;
  if (test.op === "<=") return observed <= target + tol;
  if (test.op === ">") return observed > target - tol;
  return observed < target + tol;
}

interface ClaimEvidence {
  observed: number | null;
  aPass: number;
  pairs: number;
  tasks: number;
  ci95: [number, number] | null;
  passRateWith: number | null;
}

function armRuns(results: Results): RunResult[] {
  return results.runsData ?? [];
}

function evidenceFor(test: ClaimTest, results: Results): ClaimEvidence {
  const runs = armRuns(results);
  const scope = test.tasks && test.tasks.length > 0
    ? new Set(test.tasks)
    : new Set((results.tasks ?? []).map((t) => t.id));
  const hasPlacebo = runs.some((r) => armOf(r) === "placebo");
  const usePlacebo = test.baseline !== "none" && hasPlacebo;
  const baselineArm: Arm = usePlacebo ? "placebo" : "none";
  const seed = typeof results.seed === "number" ? results.seed : 42;

  const map = new Map<string, { skill?: RunResult; baseline?: RunResult }>();
  for (const r of runs) {
    if (!scope.has(r.taskId)) continue;
    const arm = armOf(r);
    if (arm !== "skill" && arm !== baselineArm) continue;
    const key = `${r.taskId}#${r.run}`;
    const entry = map.get(key) ?? {};
    if (arm === "skill") entry.skill = r;
    else entry.baseline = r;
    map.set(key, entry);
  }
  const pairs = [...map.values()].filter((p) => p.skill && p.baseline) as { skill: RunResult; baseline: RunResult }[];
  const n = pairs.length;
  const taskSet = new Set(pairs.map((p) => p.skill.taskId));
  const aPassCount = pairs.filter((p) => p.skill.passed).length;
  const bPassCount = pairs.filter((p) => p.baseline.passed).length;
  const passRateWith = n > 0 ? round(aPassCount / n) : null;

  if (n === 0) {
    return { observed: null, aPass: aPassCount, pairs: 0, tasks: taskSet.size, ci95: null, passRateWith };
  }

  if (test.metric === "passRateWith" || test.metric === "passRateWithout" || test.metric === "passRateDiff") {
    const diffs = pairs.map((p) => (p.skill.passed ? 1 : 0) - (p.baseline.passed ? 1 : 0));
    const ci = pairedBootstrapCI(diffs, seed);
    const ci95: [number, number] | null = ci ? [Math.max(-1, ci.lower), Math.min(1, ci.upper)] : null;
    const observed =
      test.metric === "passRateWith"
        ? aPassCount / n
        : test.metric === "passRateWithout"
          ? bPassCount / n
          : (aPassCount - bPassCount) / n;
    return { observed: round(observed), aPass: aPassCount, pairs: n, tasks: taskSet.size, ci95, passRateWith };
  }

  const getter = (r: RunResult): number | null => {
    if (test.metric === "tokensOutReductionPct") return r.tokensOut;
    if (test.metric === "tokensInReductionPct") return r.tokensIn;
    if (test.metric === "wallTimeReductionPct") return r.durationMs;
    return r.costUsd;
  };
  const aVals: number[] = [];
  const bVals: number[] = [];
  const diffs: number[] = [];
  const metricTasks = new Set<string>();
  for (const p of pairs) {
    const va = getter(p.skill);
    const vb = getter(p.baseline);
    if (va === null || vb === null || !Number.isFinite(va) || !Number.isFinite(vb)) continue;
    aVals.push(va);
    bVals.push(vb);
    diffs.push(va - vb);
    metricTasks.add(p.skill.taskId);
  }
  const m = diffs.length;
  if (m === 0) {
    return { observed: null, aPass: aPassCount, pairs: 0, tasks: 0, ci95: null, passRateWith };
  }
  const meanA = aVals.reduce((s, v) => s + v, 0) / m;
  const meanB = bVals.reduce((s, v) => s + v, 0) / m;
  const meanDiff = diffs.reduce((s, v) => s + v, 0) / m;
  const ci = pairedBootstrapCI(diffs, seed);
  if (meanB <= 0) {
    return { observed: null, aPass: aPassCount, pairs: m, tasks: metricTasks.size, ci95: null, passRateWith };
  }
  const observed = round((-meanDiff / meanB) * 100, 2);
  // Reduction = -(with - without) / without * 100.
  const ci95: [number, number] | null = ci
    ? [round((-ci.upper / meanB) * 100, 2), Math.min(100, round((-ci.lower / meanB) * 100, 2))]
    : null;
  return { observed, aPass: aPassCount, pairs: m, tasks: metricTasks.size, ci95, passRateWith };
}

function scopeWithRuns(test: ClaimTest, results: Results): RunResult[] {
  const runs = armRuns(results);
  const scope = test.tasks && test.tasks.length > 0
    ? new Set(test.tasks)
    : new Set((results.tasks ?? []).map((t) => t.id));
  return runs.filter((r) => armOf(r) === "skill" && scope.has(r.taskId));
}

function evaluateLegacy(claim: ClaimDef, results: Results): ClaimResult {
  const base = { id: claim.id, quote: claim.quote, source: claim.source, dateRead: claim.dateRead };
  if (claim.testable === false || !claim.test) {
    return { ...base, verdict: "untestable" as ClaimVerdict, reason: claim.reason ?? "No test is defined for this claim." };
  }
  const test = claim.test;
  const withRuns = results.runsData.filter((r) => r.withSkill);
  if (withRuns.length === 0) {
    return { ...base, verdict: "untestable" as ClaimVerdict, reason: "No with-skill runs in this results file." };
  }
  const completed = withRuns.filter((r) => r.agentExitCode === 0);
  if (completed.length === 0) {
    const firstError = withRuns.find((r) => r.error)?.error ?? "agent exit code was not 0";
    return {
      ...base,
      verdict: "untestable" as ClaimVerdict,
      metric: test.metric,
      op: test.op,
      expected: test.expected,
      tolerance: test.tolerance,
      observed: null,
      reason: `No with-skill run completed, so the claim was not tested: ${firstError}`,
    };
  }
  let observed: number | null;
  try {
    observed = measureClaim(test.metric, results.summary, test.tasks, test.baseline);
  } catch {
    observed = null;
  }
  const observedPassRateWith =
    test.metric === "passRateWith"
      ? observed
      : measureClaim("passRateWith", results.summary, test.tasks, test.baseline);

  if (observed === null) {
    return {
      ...base,
      verdict: "untestable" as ClaimVerdict,
      metric: test.metric,
      op: test.op,
      expected: test.expected,
      tolerance: test.tolerance,
      observed: null,
      ...(test.minPassRateWith !== undefined
        ? { minPassRateWith: test.minPassRateWith, observedPassRateWith }
        : {}),
      reason: "This run has no data for the metric (the agent did not report it, or the run failed).",
    };
  }

  let ok = meets(test, observed);
  let reason: string | undefined;
  if (!ok) {
    reason = `Measured ${observed} compared with expected ${test.op} ${test.expected} (tolerance ${test.tolerance}).`;
  }
  if (
    ok &&
    test.minPassRateWith !== undefined &&
    (observedPassRateWith === null || observedPassRateWith < test.minPassRateWith)
  ) {
    ok = false;
    reason = `With-skill pass rate ${observedPassRateWith ?? "n/a"} is below the required ${test.minPassRateWith}.`;
  }

  return {
    ...base,
    verdict: (ok ? "supported" : "not_supported") as ClaimVerdict,
    metric: test.metric,
    op: test.op,
    expected: test.expected,
    tolerance: test.tolerance,
    observed,
    ...(test.minPassRateWith !== undefined
      ? { minPassRateWith: test.minPassRateWith, observedPassRateWith }
      : {}),
    pairs: results.summary.placebo?.pairs ?? results.summary.pairs,
    ...(reason ? { reason } : {}),
  };
}

function evaluateEdition2(claim: ClaimDef, results: Results): ClaimResult {
  const base = { id: claim.id, quote: claim.quote, source: claim.source, dateRead: claim.dateRead };
  if (claim.testable === false || !claim.test) {
    return { ...base, verdict: "untestable" as ClaimVerdict, reason: claim.reason ?? "No test is defined for this claim." };
  }
  const test = claim.test;
  const withRuns = scopeWithRuns(test, results);
  if (withRuns.length === 0) {
    return { ...base, verdict: "untestable" as ClaimVerdict, reason: "No with-skill runs in scope for this claim." };
  }
  // A run where the agent loop failed (crash, step budget, timeout, model down)
  // is a run error, never a claim verdict.
  const agentFailed = withRuns.filter((r) => r.agentExitCode !== 0 || r.timedOut);
  if (agentFailed.length > 0) {
    const first = agentFailed.find((r) => r.error)?.error ?? `agent exit code ${agentFailed[0].agentExitCode}`;
    return {
      ...base,
      verdict: "untestable" as ClaimVerdict,
      metric: test.metric,
      op: test.op,
      expected: test.expected,
      tolerance: test.tolerance,
      observed: null,
      pairs: 0,
      reason: `Run error in ${agentFailed.length} of ${withRuns.length} skill run(s): ${first}`,
    };
  }
  if (withRuns.every((r) => r.agentExitCode !== 0)) {
    return {
      ...base,
      verdict: "untestable" as ClaimVerdict,
      metric: test.metric,
      op: test.op,
      expected: test.expected,
      tolerance: test.tolerance,
      observed: null,
      reason: "No with-skill run completed.",
    };
  }

  const ev = evidenceFor(test, results);
  if (ev.observed === null) {
    return {
      ...base,
      verdict: "untestable" as ClaimVerdict,
      metric: test.metric,
      op: test.op,
      expected: test.expected,
      tolerance: test.tolerance,
      observed: null,
      pairs: ev.pairs,
      tasks: ev.tasks,
      reason: "This run has no data for the metric (the agent did not report it, or the run failed).",
    };
  }

  const ci = ev.ci95;
  const crossZero = !ci || (ci[0] <= 0 && ci[1] >= 0);
  const minTasks = MIN_TASKS_PER_CLAIM;
  const common = {
    ...base,
    metric: test.metric,
    op: test.op,
    expected: test.expected,
    tolerance: test.tolerance,
    observed: ev.observed,
    pairs: ev.pairs,
    tasks: ev.tasks,
    ci95: ci,
    ...(test.minPassRateWith !== undefined
      ? { minPassRateWith: test.minPassRateWith, observedPassRateWith: ev.passRateWith }
      : {}),
  };

  const weak: string[] = [];
  if (ev.pairs < MIN_PAIRS) weak.push(`n=${ev.pairs} (<${MIN_PAIRS})`);
  if (ev.tasks < minTasks) weak.push(`${ev.tasks} task(s) (<${minTasks})`);
  if (crossZero) weak.push(`95% interval ${ci ? `[${(ci[0] * 100).toFixed(1)}%, ${(ci[1] * 100).toFixed(1)}%]` : "n/a"} crosses zero`);
  if (weak.length > 0) {
    return {
      ...common,
      verdict: "inconclusive" as ClaimVerdict,
      reason: `Inconclusive: ${weak.join("; ")}. Measured ${ev.observed} compared with expected ${test.op} ${test.expected}.`,
    };
  }

  let ok = meets(test, ev.observed);
  let reason: string | undefined;
  if (!ok) {
    reason = `Measured ${ev.observed} compared with expected ${test.op} ${test.expected} (tolerance ${test.tolerance}).`;
  }
  if (
    ok &&
    test.minPassRateWith !== undefined &&
    (ev.passRateWith === null || ev.passRateWith < test.minPassRateWith)
  ) {
    ok = false;
    reason = `With-skill pass rate ${ev.passRateWith ?? "n/a"} is below the required ${test.minPassRateWith}.`;
  }
  return { ...common, verdict: (ok ? "supported" : "not_supported") as ClaimVerdict, ...(reason ? { reason } : {}) };
}

export function evaluateClaim(claim: ClaimDef, results: Results, rules?: "v1" | "v2"): ClaimResult {
  const mode = rules ?? (results.edition === 2 ? "v2" : "v1");
  return mode === "v2" ? evaluateEdition2(claim, results) : evaluateLegacy(claim, results);
}

export function evaluateClaims(claims: ClaimDef[], results: Results, rules?: "v1" | "v2"): ClaimResult[] {
  return claims.map((c) => evaluateClaim(c, results, rules));
}

export function summarizeVerdicts(verdicts: ClaimResult[]): Record<ClaimVerdict, number> {
  const counts: Record<ClaimVerdict, number> = { supported: 0, not_supported: 0, untestable: 0, inconclusive: 0 };
  for (const v of verdicts) counts[v.verdict]++;
  return counts;
}

export type { DiffStats };
export { roundOrNull };

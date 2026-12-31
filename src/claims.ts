import type {
  ClaimDef,
  ClaimMetric,
  ClaimResult,
  ClaimTest,
  ClaimVerdict,
  DiffStats,
  MetricStats,
  Results,
  Summary,
} from "./types.js";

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
 * Measure one claim metric from a summary.
 * Pass-rate metrics and reductions compare the skill arm with the placebo arm
 * when the run has one (unless test.baseline is "none"), else with the no-skill baseline.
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

export function evaluateClaim(claim: ClaimDef, results: Results): ClaimResult {
  const base = {
    id: claim.id,
    quote: claim.quote,
    source: claim.source,
    dateRead: claim.dateRead,
  };
  if (claim.testable === false || !claim.test) {
    return {
      ...base,
      verdict: "untestable" as ClaimVerdict,
      reason: claim.reason ?? "No test is defined for this claim.",
    };
  }
  const test = claim.test;
  // A run where the agent itself failed (model down, crash, timeout) is not
  // evidence about the claim. Report it as untestable, not as not supported.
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

export function evaluateClaims(claims: ClaimDef[], results: Results): ClaimResult[] {
  return claims.map((c) => evaluateClaim(c, results));
}

export function summarizeVerdicts(verdicts: ClaimResult[]): Record<ClaimVerdict, number> {
  const counts: Record<ClaimVerdict, number> = { supported: 0, not_supported: 0, untestable: 0 };
  for (const v of verdicts) counts[v.verdict]++;
  return counts;
}

export type { DiffStats };
export { roundOrNull };

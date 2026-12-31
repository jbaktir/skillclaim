import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { evaluateClaims } from "./claims.js";
import { armOf, summarize } from "./runner.js";
import type { Arm, ClaimBlock, Environment, Results, RunResult, Task } from "./types.js";

const EPS = 1e-9;

function numEq(a: number | null | undefined, b: number | null | undefined): boolean {
  if (a === null || a === undefined || b === null || b === undefined) return a === b;
  return Math.abs(a - b) <= EPS;
}

function ciEq(a: [number, number] | null | undefined, b: [number, number] | null | undefined): boolean {
  if (!a || !b) return !a && !b;
  return numEq(a[0], b[0]) && numEq(a[1], b[1]);
}

type Metric = { pairs: number; withMean: number; withoutMean: number; diff: number; ci95: [number, number] | null } | null;

function metricEq(a: Metric, b: Metric): boolean {
  if (!a || !b) return !a && !b;
  return a.pairs === b.pairs && numEq(a.withMean, b.withMean) && numEq(a.withoutMean, b.withoutMean) && numEq(a.diff, b.diff) && ciEq(a.ci95, b.ci95);
}

type Diff = { pairs: number; aPass: number; bPass: number; passRateA: number; passRateB: number; diff: number; ci95: [number, number] | null } | null;

function diffEq(a: Diff, b: Diff): boolean {
  if (!a || !b) return !a && !b;
  return a.pairs === b.pairs && a.aPass === b.aPass && a.bPass === b.bPass && numEq(a.passRateA, b.passRateA) && numEq(a.passRateB, b.passRateB) && numEq(a.diff, b.diff) && ciEq(a.ci95, b.ci95);
}

/** Re-check stored numbers against the raw runs. Returns a list of problems (empty = ok). */
export function verifyResults(input: unknown): string[] {
  const problems: string[] = [];
  if (typeof input !== "object" || input === null) return ["results file is not a JSON object"];
  const r = input as Partial<Results>;

  if (r.tool !== "skillclaim") problems.push(`tool is ${JSON.stringify(r.tool)}, expected "skillclaim"`);
  if (r.schema !== 2) problems.push(`schema is ${JSON.stringify(r.schema)}, expected 2`);
  if (!Array.isArray(r.runsData)) {
    problems.push("runsData is missing or not an array");
    return problems;
  }
  if (!Array.isArray(r.tasks)) {
    problems.push("tasks is missing or not an array");
    return problems;
  }

  // Environment block must be complete in every results file.
  const env = r.environment as Partial<Environment> | undefined;
  if (!env || typeof env !== "object") {
    problems.push("environment block is missing");
  } else {
    for (const key of ["date", "node", "platform", "release", "arch", "machine", "cpuModel"] as const) {
      if (typeof env[key] !== "string" || env[key] === "") problems.push(`environment.${key} is missing`);
    }
    if (!env.agent || typeof env.agent.name !== "string" || typeof env.agent.version !== "string") {
      problems.push("environment.agent is missing");
    }
    if (!("model" in env)) problems.push("environment.model is missing");
    if (!("temperature" in env)) problems.push("environment.temperature is missing");
    if (typeof env.seed !== "number" || typeof env.runs !== "number") {
      problems.push("environment.seed or environment.runs is missing");
    }
    if (!Array.isArray(env.arms) || env.arms.length < 2) problems.push("environment.arms is missing");
    if (!env.skill || typeof env.skill.sha256 !== "string" || env.skill.sha256 === "") {
      problems.push("environment.skill.sha256 is missing");
    }
    if (typeof env.date === "string" && env.date !== r.generatedAt) {
      problems.push(`environment.date (${env.date}) does not match generatedAt (${r.generatedAt})`);
    }
  }

  const runs = r.runsData as RunResult[];
  const arms: Arm[] = Array.isArray(env?.arms) ? env!.arms! : ["skill", "none"];
  if (typeof r.runs === "number" && runs.length !== r.tasks.length * r.runs * arms.length) {
    problems.push(`runsData has ${runs.length} runs, expected ${r.tasks.length * r.runs * arms.length} (tasks x runs x arms)`);
  }
  for (const run of runs) {
    if (run.arm !== "skill" && run.arm !== "placebo" && run.arm !== "none") {
      problems.push(`run ${run.taskId}#${run.run} has no arm`);
    } else if ((run.arm === "skill") !== run.withSkill) {
      problems.push(`run ${run.taskId}#${run.run} arm and withSkill disagree`);
    }
    if (run.skillTriggered !== undefined && run.skillTriggered !== null && typeof run.skillTriggered !== "boolean") {
      problems.push(`run ${run.taskId}#${run.run} skillTriggered is not a boolean or null`);
    }
    if (run.loaded !== undefined && run.loaded !== null && typeof run.loaded !== "boolean") {
      problems.push(`run ${run.taskId}#${run.run} loaded is not a boolean or null`);
    }
    if (r.edition === 2) {
      if (typeof run.promptTokens !== "number") {
        problems.push(`run ${run.taskId}#${run.run} promptTokens is missing (edition 2)`);
      }
      const by = run.promptTokensByArm;
      if (!by || typeof by.skill !== "number" || typeof by.placebo !== "number" || typeof by.none !== "number") {
        problems.push(`run ${run.taskId}#${run.run} promptTokensByArm is missing (edition 2)`);
      } else if (by.skill > 0) {
        const pct = (Math.abs(by.placebo - by.skill) / by.skill) * 100;
        if (pct > 2) problems.push(`run ${run.taskId}#${run.run} placebo tokens ${by.placebo} differ from skill tokens ${by.skill} by ${pct.toFixed(2)}% (max 2%)`);
      }
    }
  }
  for (const task of r.tasks) {
    for (let run = 1; run <= (r.runs ?? 0); run++) {
      const group = runs.filter((x) => x.taskId === task.id && x.run === run);
      const got = new Set(group.map((x) => armOf(x)));
      if (group.length !== arms.length || arms.some((a) => !got.has(a))) {
        problems.push(`task ${task.id} run ${run} does not have one run per arm (${arms.join(", ")})`);
      }
    }
  }

  // Recompute the summary from raw runs.
  if (typeof r.seed !== "number") {
    problems.push("seed is missing");
    return problems;
  }
  const recomputed = summarize(r.tasks as Task[], runs, r.seed, r.edition === 2 ? "bootstrap" : "newcombe");
  const s = r.summary;
  if (!s) {
    problems.push("summary is missing");
    return problems;
  }
  const check = (label: string, ok: boolean) => {
    if (!ok) problems.push(`summary.${label} does not match the raw runs`);
  };
  check("pairs", s.pairs === recomputed.pairs);
  check("passes", s.passes?.withSkill === recomputed.passes.withSkill && s.passes?.withoutSkill === recomputed.passes.withoutSkill);
  check(
    "passRate",
    !!s.passRate &&
      numEq(s.passRate.withSkill, recomputed.passRate.withSkill) &&
      numEq(s.passRate.withoutSkill, recomputed.passRate.withoutSkill) &&
      numEq(s.passRate.diff, recomputed.passRate.diff) &&
      ciEq(s.passRate.ci95, recomputed.passRate.ci95),
  );
  for (const key of ["durationMs", "tokensIn", "tokensOut", "costUsd"] as const) {
    check(`metrics.${key}`, metricEq(s.metrics?.[key] ?? null, recomputed.metrics[key]));
  }
  if (!recomputed.placebo) {
    check("placebo", (s.placebo ?? null) === null);
  } else if (!s.placebo) {
    problems.push("summary.placebo is missing (the raw runs have a placebo arm)");
  } else {
    check("placebo.passes", s.placebo.passes === recomputed.placebo.passes && s.placebo.pairs === recomputed.placebo.pairs && numEq(s.placebo.passRate, recomputed.placebo.passRate));
    check("placebo.skillVsPlacebo", diffEq(s.placebo.skillVsPlacebo ?? null, recomputed.placebo.skillVsPlacebo));
    for (const key of ["durationMs", "tokensIn", "tokensOut", "costUsd"] as const) {
      check(`placebo.metrics.${key}`, metricEq(s.placebo.metrics?.[key] ?? null, recomputed.placebo.metrics[key]));
    }
  }
  check(
    "perTask",
    Array.isArray(s.perTask) &&
      s.perTask.length === recomputed.perTask.length &&
      recomputed.perTask.every((t, i) => {
        const a = s.perTask[i];
        return (
          a.taskId === t.taskId &&
          a.pairs === t.pairs &&
          a.withPass === t.withPass &&
          a.withoutPass === t.withoutPass &&
          numEq(a.diff, t.diff) &&
          ciEq(a.ci95, t.ci95) &&
          metricEq(a.durationMs ?? null, t.durationMs ?? null) &&
          a.placeboPass === t.placeboPass &&
          a.placeboPairs === t.placeboPairs &&
          numEq(a.passRatePlacebo, t.passRatePlacebo) &&
          diffEq(a.skillVsPlacebo ?? null, t.skillVsPlacebo ?? null)
        );
      }),
  );
  check("verdict", s.verdict === recomputed.verdict && s.verdictNote === recomputed.verdictNote);

  // Trigger rate (new runs). Old results did not record it, so an all-unknown run has no block.
  const trig = recomputed.triggers ?? null;
  if (trig === null) {
    check("triggers", (s.triggers ?? null) === null);
  } else if (!s.triggers) {
    problems.push("summary.triggers is missing (runs report skillTriggered)");
  } else {
    check(
      "triggers",
      s.triggers.skillRuns === trig.skillRuns &&
        s.triggers.triggered === trig.triggered &&
        s.triggers.notTriggered === trig.notTriggered &&
        s.triggers.unknown === trig.unknown &&
        numEq(s.triggers.rate, trig.rate),
    );
  }

  // Load rate for tool benchmarks (DCP: plugin loaded, not a skill trigger).
  const ld = recomputed.loads ?? null;
  if (ld === null) {
    check("loads", (s.loads ?? null) === null);
  } else if (!s.loads) {
    problems.push("summary.loads is missing (runs report loaded)");
  } else {
    check(
      "loads",
      s.loads.skillRuns === ld.skillRuns &&
        s.loads.loaded === ld.loaded &&
        s.loads.notLoaded === ld.notLoaded &&
        s.loads.unknown === ld.unknown &&
        numEq(s.loads.rate, ld.rate),
    );
  }

  // Instruction prompt tokens per arm (edition 2).
  if (r.edition === 2) {
    const pt = recomputed.promptTokens ?? null;
    if (!s.promptTokens) problems.push("summary.promptTokens is missing (edition 2)");
    else if (pt) {
      check(
        "promptTokens",
        numEq(s.promptTokens.skill, pt.skill) &&
          numEq(s.promptTokens.placebo, pt.placebo) &&
          numEq(s.promptTokens.none, pt.none),
      );
    }
  }

  // Prompt leak check (new runs). Old results have no promptLeak entries.
  const leakEntries = (r.tasks as { id: string; promptLeak?: { terms: number; leaked: string[]; clean: boolean } }[]).filter((t) => t.promptLeak);
  if (leakEntries.length > 0) {
    for (const t of leakEntries) {
      const l = t.promptLeak!;
      if (l.clean !== (l.leaked.length === 0)) problems.push(`task ${t.id} promptLeak.clean disagrees with its leaked list`);
    }
    const checked = leakEntries.filter((t) => t.promptLeak!.terms > 0);
    const leakedTasks = checked.filter((t) => t.promptLeak!.leaked.length > 0).map((t) => t.id);
    const expectedLeak = { tasks: r.tasks.length, checked: checked.length, clean: leakedTasks.length === 0, leakedTasks };
    const got = s.promptLeak;
    if (!got) problems.push("summary.promptLeak is missing (tasks report promptLeak)");
    else {
      check(
        "promptLeak",
        got.tasks === expectedLeak.tasks &&
          got.checked === expectedLeak.checked &&
          got.clean === expectedLeak.clean &&
          got.leakedTasks.length === expectedLeak.leakedTasks.length &&
          got.leakedTasks.every((id, i) => id === expectedLeak.leakedTasks[i]),
      );
    }
  } else {
    check("promptLeak", (s.promptLeak ?? null) === null);
  }

  // Pre-registration: the manifest hash stored in the results must still match the manifest file.
  const pre = r.preregistration;
  if (pre) {
    if (typeof pre.manifestSha256 !== "string" || pre.manifestSha256.length !== 64) problems.push("preregistration.manifestSha256 is missing or malformed");
    if (typeof pre.manifestPath !== "string" || pre.manifestPath === "") problems.push("preregistration.manifestPath is missing");
    if (typeof pre.hashedAt !== "string" || pre.hashedAt === "") problems.push("preregistration.hashedAt is missing");
    if (typeof pre.manifestPath === "string" && pre.manifestPath !== "" && typeof pre.manifestSha256 === "string") {
      const abs = path.resolve(pre.manifestPath);
      if (!existsSync(abs)) {
        problems.push(`preregistration manifest not found: ${pre.manifestPath}`);
      } else {
        const actual = createHash("sha256").update(readFileSync(abs)).digest("hex");
        if (actual !== pre.manifestSha256) {
          problems.push(`preregistration manifest hash mismatch for ${pre.manifestPath}: the manifest changed since the run (stored ${pre.manifestSha256.slice(0, 12)}, now ${actual.slice(0, 12)}); re-run to store a new hash`);
        }
      }
    }
  }

  // Recompute claim verdicts, when the results file has a claim block.
  const claim = r.claim as ClaimBlock | undefined;
  if (claim) {
    if (!Array.isArray(claim.claims) || !Array.isArray(claim.verdicts)) {
      problems.push("claim block needs claims and verdicts arrays");
    } else {
      const expected = evaluateClaims(
        claim.claims,
        { ...(r as Results), summary: recomputed },
        r.edition === 2 ? "v2" : "v1",
      );
      if (expected.length !== claim.verdicts.length) {
        problems.push(`claim.verdicts has ${claim.verdicts.length} entries, expected ${expected.length}`);
      } else {
        expected.forEach((e, i) => {
          const a = claim.verdicts[i];
          if (a.id !== e.id || a.verdict !== e.verdict || !numEq(a.observed ?? null, e.observed ?? null)) {
            problems.push(`claim ${e.id} verdict does not match the raw runs (stored ${a.verdict}/${a.observed}, computed ${e.verdict}/${e.observed})`);
          }
          if (r.edition === 2 && (a.pairs !== e.pairs || !ciEq(a.ci95 ?? null, e.ci95 ?? null))) {
            problems.push(`claim ${e.id} pairs/ci95 does not match the raw runs`);
          }
        });
      }
    }
  }

  return problems;
}

export function verifyResultFile(input: unknown): { ok: boolean; message: string; problems: string[] } {
  const problems = verifyResults(input);
  const r = input as Partial<Results>;
  if (problems.length === 0) {
    const claimNote = r.claim
      ? `, claims: ${r.claim.verdicts.map((v) => `${v.id}=${v.verdict}`).join(", ")}`
      : "";
    const placeboNote = r.summary?.placebo
      ? `, placebo pass ${r.summary.placebo.passes}/${r.summary.placebo.pairs}, skill vs placebo ${(r.summary.placebo.skillVsPlacebo.diff * 100).toFixed(1)}%`
      : "";
    return {
      ok: true,
      message: `OK: ${r.runsData!.length} raw runs, ${r.summary!.pairs} pairs, verdict "${r.summary!.verdict}"${placeboNote}${claimNote}`,
      problems,
    };
  }
  return { ok: false, message: `${problems.length} mismatch(es)`, problems };
}

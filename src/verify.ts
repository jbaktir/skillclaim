import { evaluateClaims } from "./claims.js";
import { summarize } from "./runner.js";
import type { ClaimBlock, Environment, Results, RunResult, Task } from "./types.js";

const EPS = 1e-9;

function numEq(a: number | null | undefined, b: number | null | undefined): boolean {
  if (a === null || a === undefined || b === null || b === undefined) return a === b;
  return Math.abs(a - b) <= EPS;
}

function ciEq(a: [number, number] | null | undefined, b: [number, number] | null | undefined): boolean {
  if (!a || !b) return !a && !b;
  return numEq(a[0], b[0]) && numEq(a[1], b[1]);
}

function metricEq(
  a: { pairs: number; withMean: number; withoutMean: number; diff: number; ci95: [number, number] | null } | null,
  b: { pairs: number; withMean: number; withoutMean: number; diff: number; ci95: [number, number] | null } | null,
): boolean {
  if (!a || !b) return !a && !b;
  return a.pairs === b.pairs && numEq(a.withMean, b.withMean) && numEq(a.withoutMean, b.withoutMean) && numEq(a.diff, b.diff) && ciEq(a.ci95, b.ci95);
}

/** Re-check stored numbers against the raw runs. Returns a list of problems (empty = ok). */
export function verifyResults(input: unknown): string[] {
  const problems: string[] = [];
  if (typeof input !== "object" || input === null) return ["results file is not a JSON object"];
  const r = input as Partial<Results>;

  if (r.tool !== "skillclaim") problems.push(`tool is ${JSON.stringify(r.tool)}, expected "skillclaim"`);
  if (r.schema !== 1) problems.push(`schema is ${JSON.stringify(r.schema)}, expected 1`);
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
    if (!env.skill || typeof env.skill.sha256 !== "string" || env.skill.sha256 === "") {
      problems.push("environment.skill.sha256 is missing");
    }
    if (typeof env.date === "string" && env.date !== r.generatedAt) {
      problems.push(`environment.date (${env.date}) does not match generatedAt (${r.generatedAt})`);
    }
  }

  const runs = r.runsData as RunResult[];
  if (typeof r.runs === "number" && runs.length !== r.tasks.length * r.runs * 2) {
    problems.push(`runsData has ${runs.length} runs, expected ${r.tasks.length * r.runs * 2} (tasks x runs x 2 arms)`);
  }
  for (const run of runs) {
    if (run.withSkill !== true && run.withSkill !== false) problems.push(`run ${run.taskId}#${run.run} has no arm`);
  }
  for (const task of r.tasks) {
    for (let run = 1; run <= (r.runs ?? 0); run++) {
      const pair = runs.filter((x) => x.taskId === task.id && x.run === run);
      if (pair.length !== 2 || pair.filter((x) => x.withSkill).length !== 1) {
        problems.push(`task ${task.id} run ${run} is not a complete pair`);
      }
    }
  }

  // Recompute the summary from raw runs.
  if (typeof r.seed !== "number") {
    problems.push("seed is missing");
    return problems;
  }
  const recomputed = summarize(r.tasks as Task[], runs, r.seed);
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
  check("perTask", Array.isArray(s.perTask) && s.perTask.length === recomputed.perTask.length && recomputed.perTask.every((t, i) => {
    const a = s.perTask[i];
    return (
      a.taskId === t.taskId &&
      a.pairs === t.pairs &&
      a.withPass === t.withPass &&
      a.withoutPass === t.withoutPass &&
      numEq(a.diff, t.diff) &&
      ciEq(a.ci95, t.ci95) &&
      metricEq(a.durationMs ?? null, t.durationMs ?? null)
    );
  }));
  check("verdict", s.verdict === recomputed.verdict && s.verdictNote === recomputed.verdictNote);

  // Recompute claim verdicts, when the results file has a claim block.
  const claim = r.claim as ClaimBlock | undefined;
  if (claim) {
    if (!Array.isArray(claim.claims) || !Array.isArray(claim.verdicts)) {
      problems.push("claim block needs claims and verdicts arrays");
    } else {
      const expected = evaluateClaims(claim.claims, { ...(r as Results), summary: recomputed });
      if (expected.length !== claim.verdicts.length) {
        problems.push(`claim.verdicts has ${claim.verdicts.length} entries, expected ${expected.length}`);
      } else {
        expected.forEach((e, i) => {
          const a = claim.verdicts[i];
          if (a.id !== e.id || a.verdict !== e.verdict || !numEq(a.observed ?? null, e.observed ?? null)) {
            problems.push(`claim ${e.id} verdict does not match the raw runs (stored ${a.verdict}/${a.observed}, computed ${e.verdict}/${e.observed})`);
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
    return {
      ok: true,
      message: `OK: ${r.runsData!.length} raw runs, ${r.summary!.pairs} pairs, verdict "${r.summary!.verdict}"${claimNote}`,
      problems,
    };
  }
  return { ok: false, message: `${problems.length} mismatch(es)`, problems };
}

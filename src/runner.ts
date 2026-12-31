import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { evaluateClaims } from "./claims.js";
import { expandCheck, loadTasks } from "./tasks.js";
import { pairedBootstrapCI, pairedPassDiffCI } from "./stats.js";
import type {
  AgentAdapter,
  ClaimDef,
  Environment,
  MetricStats,
  PairStats,
  Results,
  RunResult,
  Summary,
  Task,
  TaskSummary,
} from "./types.js";
import { copyWorkspace, mean, mulberry32, removeDir, runProcess, sha256Hex, shuffle } from "./util.js";
import { renderHtml, renderTerminal } from "./report.js";
import { VERSION } from "./version.js";

export interface SkillSource {
  repo: string | null;
  commit: string | null;
  license: string | null;
}

export interface ClaimOptions {
  skill: string;
  sourceCommit: string | null;
  claims: ClaimDef[];
}

export interface RunOptions {
  skillDir: string;
  tasksDir: string;
  repoDir: string;
  agent: AgentAdapter;
  runs: number;
  seed: number;
  timeoutMs: number;
  checkTimeoutMs: number;
  outDir: string;
  quiet?: boolean;
  /** Pinned source of a third-party skill; recorded in the environment block. */
  skillSource?: SkillSource;
  /** Claims to evaluate against the run; verdicts are stored in the results file. */
  claim?: ClaimOptions;
}

export function buildEnvironment(input: {
  date: string;
  agent: AgentAdapter;
  seed: number;
  runs: number;
  skillName: string;
  skillSha256: string;
  skillSource?: SkillSource;
}): Environment {
  const cpus = os.cpus();
  return {
    date: input.date,
    node: process.version,
    platform: os.platform(),
    release: os.release(),
    arch: os.arch(),
    machine: os.hostname(),
    cpuModel: cpus[0]?.model ?? "unknown",
    agent: { name: input.agent.name, version: input.agent.version },
    model: input.agent.model,
    temperature: input.agent.temperature ?? null,
    seed: input.seed,
    runs: input.runs,
    skill: {
      name: input.skillName,
      sha256: input.skillSha256,
      sourceRepo: input.skillSource?.repo ?? null,
      sourceCommit: input.skillSource?.commit ?? null,
      license: input.skillSource?.license ?? null,
    },
  };
}

export function buildPrompt(taskPrompt: string, withSkill: boolean, skillName: string): string {
  if (!withSkill) return taskPrompt;
  return [
    `A skill named "${skillName}" is installed in this repository at .claude/skills/${skillName}/SKILL.md.`,
    "Read it and follow it while you complete the task.",
    "",
    "Task:",
    taskPrompt,
  ].join("\n");
}

interface PairedRecord {
  taskId: string;
  run: number;
  withSkill: RunResult;
  withoutSkill: RunResult;
}

function pairRecords(runsData: RunResult[]): PairedRecord[] {
  const map = new Map<string, { withSkill?: RunResult; withoutSkill?: RunResult }>();
  for (const r of runsData) {
    const key = `${r.taskId}#${r.run}`;
    const entry = map.get(key) ?? {};
    if (r.withSkill) entry.withSkill = r;
    else entry.withoutSkill = r;
    map.set(key, entry);
  }
  const out: PairedRecord[] = [];
  for (const [key, entry] of map) {
    if (entry.withSkill && entry.withoutSkill) {
      const [taskId, run] = key.split("#");
      out.push({ taskId, run: Number(run), withSkill: entry.withSkill, withoutSkill: entry.withoutSkill });
    }
  }
  return out;
}

function computePairStats(pairs: PairedRecord[]): { stats: PairStats; a: number; b: number; c: number; d: number } {
  let a = 0;
  let b = 0;
  let c = 0;
  let d = 0;
  for (const p of pairs) {
    const w = p.withSkill.passed;
    const wo = p.withoutSkill.passed;
    if (w && wo) a++;
    else if (w && !wo) b++;
    else if (!w && wo) c++;
    else d++;
  }
  const n = pairs.length;
  const ci = pairedPassDiffCI(a, b, c, d);
  const stats: PairStats = {
    pairs: n,
    withPass: a + b,
    withoutPass: a + c,
    passRateWith: n ? (a + b) / n : 0,
    passRateWithout: n ? (a + c) / n : 0,
    diff: n ? (a + b - (a + c)) / n : 0,
    ci95: ci ? [ci.lower, ci.upper] : null,
  };
  return { stats, a, b, c, d };
}

function computeMetric(pairs: PairedRecord[], getter: (r: RunResult) => number | null, seed: number): MetricStats | null {
  const withValues: number[] = [];
  const withoutValues: number[] = [];
  const diffs: number[] = [];
  for (const p of pairs) {
    const w = getter(p.withSkill);
    const wo = getter(p.withoutSkill);
    if (w === null || wo === null || !Number.isFinite(w) || !Number.isFinite(wo)) continue;
    withValues.push(w);
    withoutValues.push(wo);
    diffs.push(w - wo);
  }
  if (diffs.length === 0) return null;
  const ci = pairedBootstrapCI(diffs, seed);
  return {
    pairs: diffs.length,
    withMean: mean(withValues),
    withoutMean: mean(withoutValues),
    diff: mean(diffs),
    ci95: ci ? [ci.lower, ci.upper] : null,
  };
}

export function summarize(tasks: Task[], runsData: RunResult[], seed: number): Summary {
  const pairs = pairRecords(runsData);
  const overall = computePairStats(pairs).stats;
  const perTask: TaskSummary[] = tasks.map((task) => {
    const taskPairs = pairs.filter((p) => p.taskId === task.id);
    const { stats } = computePairStats(taskPairs);
    const durationMs = computeMetric(taskPairs, (r) => r.durationMs, seed);
    return { taskId: task.id, ...stats, durationMs };
  });

  const metrics = {
    durationMs: computeMetric(pairs, (r) => r.durationMs, seed),
    tokensIn: computeMetric(pairs, (r) => r.tokensIn, seed),
    tokensOut: computeMetric(pairs, (r) => r.tokensOut, seed),
    costUsd: computeMetric(pairs, (r) => r.costUsd, seed),
  };

  let verdict: Summary["verdict"] = "no clear pass-rate difference";
  if (overall.ci95) {
    if (overall.ci95[0] > 0) verdict = "helped";
    else if (overall.ci95[1] < 0) verdict = "hurt";
  }
  const verdictNote =
    overall.pairs === 0
      ? "No valid pairs."
      : verdict === "helped"
        ? "The 95% interval for the pass-rate difference is above zero."
        : verdict === "hurt"
          ? "The 95% interval for the pass-rate difference is below zero."
          : "The 95% interval for the pass-rate difference includes zero.";

  return {
    pairs: overall.pairs,
    passes: { withSkill: overall.withPass, withoutSkill: overall.withoutPass },
    passRate: {
      withSkill: overall.passRateWith,
      withoutSkill: overall.passRateWithout,
      diff: overall.diff,
      ci95: overall.ci95,
    },
    metrics,
    perTask,
    verdict,
    verdictNote,
  };
}

export async function runSuite(opts: RunOptions): Promise<Results> {
  if (!Number.isInteger(opts.runs) || opts.runs < 1) throw new Error("--runs must be an integer >= 1");
  const skillDir = path.resolve(opts.skillDir);
  const tasksDir = path.resolve(opts.tasksDir);
  const repoDir = path.resolve(opts.repoDir);
  const outDir = path.resolve(opts.outDir);
  const skillName = path.basename(skillDir);

  // Fail early if the skill directory has no SKILL.md.
  const skillText = await readFile(path.join(skillDir, "SKILL.md"), "utf8");
  const skillSha256 = sha256Hex(skillText);

  const tasks = loadTasks(tasksDir);
  const rng = mulberry32(opts.seed);
  const runsData: RunResult[] = [];
  let order = 0;

  for (const task of tasks) {
    for (let run = 1; run <= opts.runs; run++) {
      const pairOrder = shuffle([true, false], rng);
      for (const withSkill of pairOrder) {
        order++;
        const workdir = await copyWorkspace(repoDir, {
          excludeAbs: [outDir],
          skipNames: [".git", "node_modules"],
        });
        const sandbox = path.dirname(workdir);
        try {
          if (withSkill) {
            const dest = path.join(workdir, ".claude", "skills", skillName);
            await mkdir(path.dirname(dest), { recursive: true });
            await cp(skillDir, dest, { recursive: true });
          }
          const prompt = buildPrompt(task.prompt, withSkill, skillName);
          const started = Date.now();
          let agentResult;
          try {
            agentResult = await opts.agent.run({
              prompt,
              workdir,
              withSkill,
              skillDir,
              skillName,
              timeoutMs: opts.timeoutMs,
            });
          } catch (err) {
            agentResult = {
              exitCode: null,
              timedOut: false,
              tokensIn: null,
              tokensOut: null,
              costUsd: null,
              error: err instanceof Error ? err.message : String(err),
            };
          }
          const durationMs = Date.now() - started;

          const checkCmd = expandCheck(task.check, task.dir, workdir);
          const check = await runProcess(checkCmd, [], {
            cwd: workdir,
            shell: true,
            timeoutMs: opts.checkTimeoutMs,
            env: {
              ...process.env,
              SKILLCLAIM_WORKDIR: workdir,
              SKILLCLAIM_TASK_DIR: task.dir,
            },
          });
          const passed =
            check.code === 0 && !check.timedOut && !agentResult.timedOut;

          let error = agentResult.error;
          if (!error && !passed) {
            error = check.timedOut
              ? `check timed out after ${opts.checkTimeoutMs} ms`
              : `check exited with code ${check.code}: ${(check.stderr || check.stdout).trim().slice(0, 300)}`;
          }

          const result: RunResult = {
            taskId: task.id,
            run,
            withSkill,
            order,
            passed,
            checkExitCode: check.code,
            agentExitCode: agentResult.exitCode,
            timedOut: agentResult.timedOut || check.timedOut,
            durationMs,
            tokensIn: agentResult.tokensIn,
            tokensOut: agentResult.tokensOut,
            costUsd: agentResult.costUsd,
            ...(error ? { error } : {}),
          };
          runsData.push(result);
          if (!opts.quiet) {
            const mark = passed ? "PASS" : "FAIL";
            process.stderr.write(
              `[skillclaim] ${task.id} run ${run} ${withSkill ? "with   " : "without"} ${mark} (${durationMs} ms)\n`,
            );
          }
        } finally {
          await removeDir(sandbox);
        }
      }
    }
  }

  const summary = summarize(tasks, runsData, opts.seed);
  const generatedAt = new Date().toISOString();
  const results: Results = {
    tool: "skillclaim",
    schema: 1,
    version: VERSION,
    generatedAt,
    environment: buildEnvironment({
      date: generatedAt,
      agent: opts.agent,
      seed: opts.seed,
      runs: opts.runs,
      skillName,
      skillSha256,
      skillSource: opts.skillSource,
    }),
    skill: { name: skillName, dir: skillDir },
    repo: repoDir,
    tasksDir,
    agent: opts.agent.name,
    runs: opts.runs,
    seed: opts.seed,
    tasks: tasks.map((t) => ({ id: t.id })),
    runsData,
    summary,
  };
  if (opts.claim) {
    results.claim = {
      skill: opts.claim.skill,
      sourceCommit: opts.claim.sourceCommit,
      claims: opts.claim.claims,
      verdicts: evaluateClaims(opts.claim.claims, results),
    };
  }

  await mkdir(outDir, { recursive: true });
  await writeFile(path.join(outDir, "results.json"), JSON.stringify(results, null, 2) + "\n", "utf8");
  await writeFile(path.join(outDir, "report.html"), renderHtml(results), "utf8");

  if (!opts.quiet) {
    process.stdout.write("\n" + renderTerminal(results) + "\n\n");
    process.stdout.write(`Wrote ${path.join(outDir, "results.json")}\n`);
    process.stdout.write(`Wrote ${path.join(outDir, "report.html")}\n`);
  }
  return results;
}


import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { evaluateClaims } from "./claims.js";
import { expandCheck, loadTasks } from "./tasks.js";
import { pairedBootstrapCI, pairedPassDiffCI } from "./stats.js";
import { instructionTokens, makeNeutralInstruction } from "./placebo.js";
import type {
  AgentAdapter,
  Arm,
  ClaimDef,
  DiffStats,
  Environment,
  MetricStats,
  PairStats,
  PlaceboSummary,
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
  /** Run the placebo arm (empty skill folder). Default: true. */
  placebo?: boolean;
  /** "mention" (default): the with-skill prompt names the skill. "none": the prompt never mentions a skill. */
  promptMode?: "mention" | "none";
  /** "single" (default): skillDir holds one SKILL.md. "skills-dir": every folder under skillDir/skills/ is installed. "none": a tool benchmark with no skill folder; the skill arm turns on the tool (SKILLCLAIM_WITH_SKILL=1) and the hash covers README.md. */
  skillLayout?: "single" | "skills-dir" | "none";
  /** Pinned source of a third-party skill; recorded in the environment block. */
  skillSource?: SkillSource;
  /** Claims to evaluate against the run; verdicts are stored in the results file. */
  claim?: ClaimOptions;
  /** Pre-registration hash of the manifest, recorded in results (new runs only). */
  preregistration?: { manifestSha256: string; manifestPath: string; hashedAt: string };
}

export function buildEnvironment(input: {
  date: string;
  agent: AgentAdapter;
  seed: number;
  runs: number;
  arms: Arm[];
  promptMode?: "mention" | "none";
  skillLayout?: "single" | "skills-dir" | "none";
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
    arms: input.arms,
    promptMode: input.promptMode ?? "mention",
    skillLayout: input.skillLayout ?? "single",
    skill: {
      name: input.skillName,
      sha256: input.skillSha256,
      sourceRepo: input.skillSource?.repo ?? null,
      sourceCommit: input.skillSource?.commit ?? null,
      license: input.skillSource?.license ?? null,
    },
  };
}

export function buildPrompt(taskPrompt: string, withSkillPrompt: boolean, skillName: string, promptMode: "mention" | "none" = "mention"): string {
  if (!withSkillPrompt || promptMode === "none") return taskPrompt;
  return [
    `A skill named "${skillName}" is installed in this repository at .claude/skills/${skillName}/SKILL.md.`,
    "Read it and follow it while you complete the task.",
    "",
    "Task:",
    taskPrompt,
  ].join("\n");
}

export function armOf(run: RunResult): Arm {
  if (run.arm === "skill" || run.arm === "placebo" || run.arm === "none") return run.arm;
  return run.withSkill ? "skill" : "none";
}

interface TripleRecord {
  taskId: string;
  run: number;
  skill?: RunResult;
  placebo?: RunResult;
  none?: RunResult;
}

function tripleRecords(runsData: RunResult[]): TripleRecord[] {
  const map = new Map<string, TripleRecord>();
  for (const r of runsData) {
    const key = `${r.taskId}#${r.run}`;
    const entry = map.get(key) ?? { taskId: r.taskId, run: r.run };
    entry[armOf(r)] = r;
    map.set(key, entry);
  }
  return [...map.values()];
}

/** Paired pass-rate difference of arm a minus arm b. Edition 2 uses a paired bootstrap interval; old files used Newcombe method 10. */
export function comparePassRates(a: boolean[], b: boolean[], seed = 42, ciMethod: "bootstrap" | "newcombe" = "bootstrap"): DiffStats {
  let aa = 0;
  let ab = 0;
  let ba = 0;
  let bb = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] && b[i]) aa++;
    else if (a[i] && !b[i]) ab++;
    else if (!a[i] && b[i]) ba++;
    else bb++;
  }
  const n = a.length;
  if (n === 0) {
    return { pairs: 0, aPass: 0, bPass: 0, passRateA: 0, passRateB: 0, diff: 0, ci95: null };
  }
  let ci95: [number, number] | null = null;
  if (ciMethod === "bootstrap") {
    const diffs = a.map((v, i) => (v ? 1 : 0) - (b[i] ? 1 : 0));
    const ci = pairedBootstrapCI(diffs, seed);
    ci95 = ci ? [Math.max(-1, ci.lower), Math.min(1, ci.upper)] : null;
  } else {
    const ci = pairedPassDiffCI(aa, ab, ba, bb);
    ci95 = ci ? [ci.lower, ci.upper] : null;
  }
  return {
    pairs: n,
    aPass: aa + ab,
    bPass: aa + ba,
    passRateA: (aa + ab) / n,
    passRateB: (aa + ba) / n,
    diff: (aa + ab - (aa + ba)) / n,
    ci95,
  };
}

function toPairStats(d: DiffStats): PairStats {
  return {
    pairs: d.pairs,
    withPass: d.aPass,
    withoutPass: d.bPass,
    passRateWith: d.passRateA,
    passRateWithout: d.passRateB,
    diff: d.diff,
    ci95: d.ci95,
  };
}

/** Paired metric difference of arm a minus arm b, with a paired bootstrap interval. */
export function compareMetric(
  aRuns: RunResult[],
  bRuns: RunResult[],
  getter: (r: RunResult) => number | null,
  seed: number,
): MetricStats | null {
  const aValues: number[] = [];
  const bValues: number[] = [];
  const diffs: number[] = [];
  for (let i = 0; i < aRuns.length; i++) {
    const va = getter(aRuns[i]);
    const vb = getter(bRuns[i]);
    if (va === null || vb === null || !Number.isFinite(va) || !Number.isFinite(vb)) continue;
    aValues.push(va);
    bValues.push(vb);
    diffs.push(va - vb);
  }
  if (diffs.length === 0) return null;
  const ci = pairedBootstrapCI(diffs, seed);
  return {
    pairs: diffs.length,
    withMean: mean(aValues),
    withoutMean: mean(bValues),
    diff: mean(diffs),
    ci95: ci ? [ci.lower, ci.upper] : null,
  };
}

function alignedMetric(
  triples: TripleRecord[],
  armA: Arm,
  armB: Arm,
  getter: (r: RunResult) => number | null,
  seed: number,
): MetricStats | null {
  const a: RunResult[] = [];
  const b: RunResult[] = [];
  for (const t of triples) {
    const ra = t[armA];
    const rb = t[armB];
    if (ra && rb) {
      a.push(ra);
      b.push(rb);
    }
  }
  return compareMetric(a, b, getter, seed);
}

function pairChecks(triples: TripleRecord[], armA: Arm, armB: Arm): { a: boolean[]; b: boolean[] } {
  const a: boolean[] = [];
  const b: boolean[] = [];
  for (const t of triples) {
    const ra = t[armA];
    const rb = t[armB];
    if (ra && rb) {
      a.push(ra.passed);
      b.push(rb.passed);
    }
  }
  return { a, b };
}

export function summarize(
  tasks: Task[],
  runsData: RunResult[],
  seed: number,
  ciMethod: "bootstrap" | "newcombe" = "bootstrap",
): Summary {
  const triples = tripleRecords(runsData);
  const base = pairChecks(triples, "skill", "none");
  const overall = comparePassRates(base.a, base.b, seed, ciMethod);

  const placeboRuns = triples.filter((t) => t.skill && t.placebo);
  const hasPlacebo = placeboRuns.length > 0;
  let placebo: PlaceboSummary | null = null;
  if (hasPlacebo) {
    const vs = pairChecks(triples, "skill", "placebo");
    const vsStats = comparePassRates(vs.a, vs.b, seed, ciMethod);
    placebo = {
      pairs: vsStats.pairs,
      passes: vsStats.bPass,
      passRate: vsStats.passRateB,
      skillVsPlacebo: vsStats,
      metrics: {
        durationMs: alignedMetric(triples, "skill", "placebo", (r) => r.durationMs, seed),
        tokensIn: alignedMetric(triples, "skill", "placebo", (r) => r.tokensIn, seed),
        tokensOut: alignedMetric(triples, "skill", "placebo", (r) => r.tokensOut, seed),
        costUsd: alignedMetric(triples, "skill", "placebo", (r) => r.costUsd, seed),
      },
    };
  }

  const perTask: TaskSummary[] = tasks.map((task) => {
    const taskTriples = triples.filter((t) => t.taskId === task.id);
    const b = pairChecks(taskTriples, "skill", "none");
    const stats = comparePassRates(b.a, b.b, seed, ciMethod);
    const p = pairChecks(taskTriples, "skill", "placebo");
    const pStats = p.a.length > 0 ? comparePassRates(p.a, p.b, seed, ciMethod) : null;
    const durationMs = alignedMetric(taskTriples, "skill", "none", (r) => r.durationMs, seed);
    return {
      taskId: task.id,
      ...toPairStats(stats),
      durationMs,
      placeboPairs: pStats?.pairs ?? 0,
      placeboPass: pStats?.bPass ?? 0,
      passRatePlacebo: pStats?.passRateB ?? 0,
      skillVsPlacebo: pStats,
    };
  });

  // Trigger rate over the skill arm, for runs that report it.
  let triggers: Summary["triggers"] = undefined;
  const skillRuns = runsData.filter((r) => armOf(r) === "skill");
  if (skillRuns.some((r) => typeof r.skillTriggered === "boolean")) {
    const known = skillRuns.filter((r) => typeof r.skillTriggered === "boolean");
    const triggered = known.filter((r) => r.skillTriggered === true).length;
    const notTriggered = known.filter((r) => r.skillTriggered === false).length;
    triggers = {
      skillRuns: skillRuns.length,
      triggered,
      notTriggered,
      unknown: skillRuns.length - known.length,
      rate: known.length > 0 ? triggered / known.length : null,
    };
  }

  // Load rate over the skill arm for tool benchmarks (DCP: plugin loaded, not a trigger).
  let loads: Summary["loads"] = undefined;
  if (skillRuns.some((r) => typeof r.loaded === "boolean")) {
    const known = skillRuns.filter((r) => typeof r.loaded === "boolean");
    const loaded = known.filter((r) => r.loaded === true).length;
    const notLoaded = known.filter((r) => r.loaded === false).length;
    loads = {
      skillRuns: skillRuns.length,
      loaded,
      notLoaded,
      unknown: skillRuns.length - known.length,
      rate: known.length > 0 ? loaded / known.length : null,
    };
  }

  // Instruction (prompt) token length per arm, recorded for the length-matched placebo.
  let promptTokens: Summary["promptTokens"] = undefined;
  if (runsData.some((r) => typeof r.promptTokens === "number")) {
    const avg = (arm: Arm) => {
      const rs = runsData.filter((r) => armOf(r) === arm && typeof r.promptTokens === "number");
      return rs.length === 0 ? 0 : mean(rs.map((r) => r.promptTokens as number));
    };
    promptTokens = { skill: avg("skill"), placebo: avg("placebo"), none: avg("none") };
  }

  const metrics = {
    durationMs: alignedMetric(triples, "skill", "none", (r) => r.durationMs, seed),
    tokensIn: alignedMetric(triples, "skill", "none", (r) => r.tokensIn, seed),
    tokensOut: alignedMetric(triples, "skill", "none", (r) => r.tokensOut, seed),
    costUsd: alignedMetric(triples, "skill", "none", (r) => r.costUsd, seed),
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
    passes: { withSkill: overall.aPass, withoutSkill: overall.bPass },
    passRate: {
      withSkill: overall.passRateA,
      withoutSkill: overall.passRateB,
      diff: overall.diff,
      ci95: overall.ci95,
    },
    metrics,
    placebo,
    ...(triggers !== undefined ? { triggers } : {}),
    ...(loads !== undefined ? { loads } : {}),
    ...(promptTokens !== undefined ? { promptTokens } : {}),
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

  const skillLayout = opts.skillLayout ?? "single";
  const promptMode = opts.promptMode ?? "mention";
  // Fail early if the skill has no SKILL.md.
  let skillSha256: string;
  let bundleSkillDirs: string[] = [];
  let bundleSkillTexts: Record<string, string> = {};
  let singleSkillText = "";
  if (skillLayout === "none") {
    // Tool benchmark: no skill folder. The skill hash covers the pinned README.
    skillSha256 = sha256Hex(await readFile(path.join(skillDir, "README.md"), "utf8"));
  } else if (skillLayout === "skills-dir") {
    const bundleRoot = path.join(skillDir, "skills");
    const entries = await readdir(bundleRoot, { withFileTypes: true });
    bundleSkillDirs = entries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
    const texts: string[] = [];
    for (const name of bundleSkillDirs) {
      const text = await readFile(path.join(bundleRoot, name, "SKILL.md"), "utf8");
      bundleSkillTexts[name] = text;
      texts.push(text);
    }
    if (texts.length === 0) throw new Error(`No skills found under ${bundleRoot}`);
    skillSha256 = sha256Hex(texts.join("\n---\n"));
  } else {
    singleSkillText = await readFile(path.join(skillDir, "SKILL.md"), "utf8");
    skillSha256 = sha256Hex(singleSkillText);
  }
  // Instruction word count per arm. The placebo gets neutral filler of the same length.
  const skillInstructionTokens = skillLayout === "skills-dir"
    ? Object.values(bundleSkillTexts).reduce((s, t) => s + instructionTokens(t), 0)
    : skillLayout === "none" ? 0 : instructionTokens(singleSkillText);
  // Precompute the matched placebo text per skill folder (token-matched, within 2%).
  const placeboTexts: Record<string, string> = {};
  if (skillLayout === "skills-dir") {
    for (const name of bundleSkillDirs) {
      placeboTexts[name] = makeNeutralInstruction(name, instructionTokens(bundleSkillTexts[name] ?? ""));
    }
  } else if (skillLayout === "single") {
    placeboTexts[skillName] = makeNeutralInstruction(skillName, instructionTokens(singleSkillText));
  }
  const placeboInstructionTokens = skillLayout === "skills-dir"
    ? Object.values(placeboTexts).reduce((s, t) => s + instructionTokens(t), 0)
    : skillLayout === "none" ? 0 : instructionTokens(placeboTexts[skillName] ?? "");
  const promptTokensByArm: Record<Arm, number> = {
    skill: skillInstructionTokens,
    placebo: placeboInstructionTokens,
    none: 0,
  };

  const arms: Arm[] = opts.placebo === false ? ["skill", "none"] : ["skill", "placebo", "none"];
  const tasks = loadTasks(tasksDir);
  const rng = mulberry32(opts.seed);
  const runsData: RunResult[] = [];
  let order = 0;

  for (const task of tasks) {
    for (let run = 1; run <= opts.runs; run++) {
      const armOrder = shuffle(arms, rng);
      for (const arm of armOrder) {
        order++;
        const withSkill = arm === "skill";
        const workdir = await copyWorkspace(task.repoDir ?? repoDir, {
          excludeAbs: [outDir],
          skipNames: [".git", "node_modules"],
        });
        const sandbox = path.dirname(workdir);
        try {
          let armSkillDir = skillDir;
          const skillsRoot = path.join(workdir, ".claude", "skills");
          if (skillLayout === "none") {
            armSkillDir = skillDir;
          } else if (skillLayout === "skills-dir") {
            await mkdir(skillsRoot, { recursive: true });
            for (const name of bundleSkillDirs) {
              if (arm === "skill") {
                await cp(path.join(skillDir, "skills", name), path.join(skillsRoot, name), { recursive: true });
              } else if (arm === "placebo") {
                const dir = path.join(skillsRoot, name);
                await mkdir(dir, { recursive: true });
                await writeFile(
                  path.join(dir, "SKILL.md"),
                  placeboTexts[name] ?? makeNeutralInstruction(name, 0),
                  "utf8",
                );
              }
            }
            armSkillDir = arm === "skill" ? path.join(skillDir, "skills") : skillsRoot;
          } else if (arm === "skill") {
            const dest = path.join(skillsRoot, skillName);
            await mkdir(path.dirname(dest), { recursive: true });
            await cp(skillDir, dest, { recursive: true });
          } else if (arm === "placebo") {
            // Length-matched neutral placebo: same folder path, a SKILL.md with the
            // same instruction word count as the real skill, but no skill content or scripts.
            const dest = path.join(skillsRoot, skillName);
            await mkdir(dest, { recursive: true });
            await writeFile(
              path.join(dest, "SKILL.md"),
              placeboTexts[skillName] ?? makeNeutralInstruction(skillName, 0),
              "utf8",
            );
            armSkillDir = dest;
          }
          const prompt = buildPrompt(task.prompt, arm !== "none", skillName, promptMode);
          const started = Date.now();
          let agentResult;
          try {
            agentResult = await opts.agent.run({
              prompt,
              workdir,
              withSkill,
              skillDir: armSkillDir,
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
          const skillTriggered = agentResult.skillTriggered ?? null;
          const loaded = agentResult.loaded ?? null;
          const promptTokens = promptTokensByArm[arm];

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
          const passed = check.code === 0 && !check.timedOut && !agentResult.timedOut;

          let error = agentResult.error;
          if (!error && !passed) {
            error = check.timedOut
              ? `check timed out after ${opts.checkTimeoutMs} ms`
              : `check exited with code ${check.code}: ${(check.stderr || check.stdout).trim().slice(0, 300)}`;
          }

          const result: RunResult = {
            taskId: task.id,
            run,
            arm,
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
            skillTriggered,
            ...(loaded !== null ? { loaded } : {}),
            promptTokens,
            promptTokensByArm: { ...promptTokensByArm },
            ...(error ? { error } : {}),
          };
          runsData.push(result);
          if (!opts.quiet) {
            const mark = passed ? "PASS" : "FAIL";
            const label = arm === "skill" ? "with   " : arm === "placebo" ? "placebo" : "without";
            process.stderr.write(`[skillclaim] ${task.id} run ${run} ${label} ${mark} (${durationMs} ms)\n`);
          }
        } finally {
          await removeDir(sandbox);
        }
      }
    }
  }

  const summary = summarize(tasks, runsData, opts.seed);
  // Prompt leak check: answer terms must not appear in the task prompt.
  const taskRecords = tasks.map((t) => {
    const terms = t.leakTerms ?? [];
    const lower = t.prompt.toLowerCase();
    const leaked = terms.filter((term) => lower.includes(term.toLowerCase()));
    return {
      id: t.id,
      promptSha256: sha256Hex(t.prompt),
      promptLeak: { terms: terms.length, leaked, clean: leaked.length === 0 },
    };
  });
  const checkedTasks = taskRecords.filter((t) => t.promptLeak.terms > 0);
  const leakedTasks = checkedTasks.filter((t) => t.promptLeak.leaked.length > 0).map((t) => t.id);
  summary.promptLeak = {
    tasks: taskRecords.length,
    checked: checkedTasks.length,
    clean: leakedTasks.length === 0,
    leakedTasks,
  };
  const generatedAt = new Date().toISOString();
  const results: Results = {
    tool: "skillclaim",
    schema: 2,
    edition: 2,
    version: VERSION,
    generatedAt,
    environment: buildEnvironment({
      date: generatedAt,
      agent: opts.agent,
      seed: opts.seed,
      runs: opts.runs,
      arms,
      promptMode,
      skillLayout,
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
    tasks: taskRecords,
    runsData,
    summary,
    ...(opts.preregistration ? { preregistration: opts.preregistration } : {}),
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

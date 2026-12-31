import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { commandAdapter } from "./agents/command.js";
import { claudeAdapter } from "./agents/claude.js";
import { opencodeAdapter } from "./agents/opencode.js";
import { openaiAdapter } from "./agents/openai.js";
import { normalizeRunConfig } from "./config.js";
import { runSuite } from "./runner.js";
import type { AgentAdapter, ClaimDef, Results } from "./types.js";
import { runProcess } from "./util.js";

export interface LockEntry {
  repo: string;
  url: string;
  commit: string;
  license: string;
  skillPath: string;
  readmePath: string;
  /** SHA-256 of pinned files, keyed by path from the repo root. */
  files: Record<string, string>;
}

export interface LockFile {
  schema: 1;
  lockedAt: string;
  skills: Record<string, LockEntry>;
}

export interface BenchmarkManifest {
  skill: string;
  source: {
    url: string;
    commit: string;
    license: string;
    readAt: string;
    skillPath: string;
  };
  reproduce: string;
  /** Null when no claim can be run here (for example superpowers). */
  run: {
    agent: "command" | "openai" | "claude" | "opencode";
    agentCmd?: string;
    model?: string;
    baseUrl?: string;
    apiKeyEnv?: string;
    /** Context and output limits declared to opencode for a local provider model. */
    contextLimit?: number;
    outputLimit?: number;
    /** Default true. Set false to skip the placebo arm. */
    placebo?: boolean;
    promptMode?: "mention" | "none";
    skillLayout?: "single" | "skills-dir" | "none";
    tasks: string;
    repo: string;
    runs: number;
    seed: number;
    timeoutMs?: number;
    checkTimeoutMs?: number;
  } | null;
  claims: ClaimDef[];
  notes?: string[];
}

function sha256(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

function expand(value: string, benchmarksDir: string): string {
  return value.replaceAll("{benchmarks}", benchmarksDir);
}

export async function loadManifest(benchmarksDir: string, name: string): Promise<BenchmarkManifest> {
  const file = path.join(benchmarksDir, name, "manifest.json");
  return JSON.parse(await readFile(file, "utf8")) as BenchmarkManifest;
}

export async function loadLock(benchmarksDir: string): Promise<LockFile> {
  return JSON.parse(await readFile(path.join(benchmarksDir, "lock.json"), "utf8")) as LockFile;
}

/**
 * Fetch a third-party skill at its pinned commit into the cache folder and
 * check the pinned hashes. Nothing from the skill is stored in this repo.
 */
export async function fetchPinnedSkill(
  benchmarksDir: string,
  cacheDir: string,
  name: string,
): Promise<{ dir: string; entry: LockEntry }> {
  const lock = await loadLock(benchmarksDir);
  const entry = lock.skills[name];
  if (!entry) throw new Error(`No lock entry for skill "${name}" in benchmarks/lock.json`);
  const target = path.resolve(cacheDir, name);
  const marker = path.join(target, ".skillclaim-commit");
  const cached = existsSync(marker) && (await readFile(marker, "utf8")).trim() === entry.commit;
  if (!cached) {
    await rm(target, { recursive: true, force: true });
    await mkdir(target, { recursive: true });
    const url = `https://codeload.github.com/${entry.repo}/tar.gz/${entry.commit}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(120000) });
    if (!res.ok) throw new Error(`Could not fetch ${url}: HTTP ${res.status}`);
    const archive = path.join(await mkdtemp(path.join(tmpdir(), "skillclaim-fetch-")), "skill.tar.gz");
    await writeFile(archive, Buffer.from(await res.arrayBuffer()));
    const tar = await runProcess("tar", ["-xzf", archive, "-C", target, "--strip-components=1"], {
      timeoutMs: 120000,
    });
    await rm(path.dirname(archive), { recursive: true, force: true });
    if (tar.code !== 0) throw new Error(`tar failed: ${tar.stderr.trim()}`);
    await writeFile(marker, entry.commit + "\n", "utf8");
  }

  for (const [rel, expected] of Object.entries(entry.files)) {
    const abs = path.join(target, rel);
    if (!existsSync(abs)) throw new Error(`Pinned file missing: ${rel} (${entry.repo}@${entry.commit})`);
    const actual = sha256(await readFile(abs));
    if (actual !== expected) {
      throw new Error(
        `Hash mismatch for ${rel} in ${name}@${entry.commit.slice(0, 12)}: expected ${expected.slice(0, 12)}, got ${actual.slice(0, 12)}. Clear the cache folder and retry.`,
      );
    }
  }
  return { dir: path.join(target, entry.skillPath), entry };
}

export interface BenchmarkOptions {
  benchmarksDir: string;
  cacheDir: string;
  outDir: string;
  name: string;
  quiet?: boolean;
}

/** Run one benchmark: fetch the pinned skill, run the tasks, evaluate claims, write results. */
export async function runBenchmark(opts: BenchmarkOptions): Promise<{ results: Results; jsonPath: string; mdPath: string }> {
  const benchmarksDir = path.resolve(opts.benchmarksDir);
  const manifestFile = path.join(benchmarksDir, opts.name, "manifest.json");
  const manifestText = await readFile(manifestFile, "utf8");
  const manifest = JSON.parse(manifestText) as BenchmarkManifest;
  const relManifest = path.relative(process.cwd(), manifestFile);
  const preregistration = {
    manifestSha256: sha256(Buffer.from(manifestText, "utf8")),
    manifestPath: relManifest.startsWith("..") ? manifestFile : relManifest,
    hashedAt: new Date().toISOString(),
  };
  if (!manifest.run) {
    throw new Error(`Benchmark "${opts.name}" has no run block: its claims are untestable with free local resources right now. See benchmarks/${opts.name}/manifest.json and results/summary.md.`);
  }
  // Optional manifest run fields get defaults; a bad value warns once and falls back.
  const cfg = normalizeRunConfig(manifest.run);
  const run = { ...manifest.run, ...cfg };
  const { dir: skillDir, entry } = await fetchPinnedSkill(benchmarksDir, opts.cacheDir, opts.name);

  let agent: AgentAdapter;
  if (run.agent === "command") {
    if (!run.agentCmd) throw new Error("Manifest run.agent is command but run.agentCmd is missing");
    agent = commandAdapter(expand(run.agentCmd, benchmarksDir));
  } else if (run.agent === "openai") {
    agent = openaiAdapter({
      baseUrl: run.baseUrl ?? "http://127.0.0.1:18020/v1",
      model: run.model ?? "local",
      apiKeyEnv: run.apiKeyEnv,
    });
  } else if (run.agent === "opencode") {
    if (!run.model) throw new Error("Manifest run.agent is opencode but run.model is missing");
    agent = opencodeAdapter({
      model: run.model,
      baseUrl: run.baseUrl,
      apiKeyEnv: run.apiKeyEnv,
      contextLimit: cfg.contextLimit,
      outputLimit: cfg.outputLimit,
    });
  } else {
    agent = claudeAdapter();
  }

  const results = await runSuite({
    skillDir,
    tasksDir: path.resolve(expand(run.tasks, benchmarksDir)),
    repoDir: path.resolve(expand(run.repo, benchmarksDir)),
    agent,
    runs: cfg.runs,
    seed: cfg.seed,
    timeoutMs: cfg.timeoutMs,
    checkTimeoutMs: cfg.checkTimeoutMs,
    outDir: path.join(opts.outDir, `${opts.name}-${run.agent}`),
    quiet: opts.quiet,
    placebo: cfg.placebo,
    promptMode: cfg.promptMode,
    skillLayout: cfg.skillLayout,
    skillSource: { repo: entry.url, commit: entry.commit, license: entry.license },
    claim: { skill: opts.name, sourceCommit: entry.commit, claims: manifest.claims },
    preregistration,
  });

  await mkdir(opts.outDir, { recursive: true });
  const base = `${opts.name}-${run.agent}`;
  const jsonPath = path.join(opts.outDir, `${base}.json`);
  const mdPath = path.join(opts.outDir, `${base}.md`);
  await writeFile(jsonPath, JSON.stringify(results, null, 2) + "\n", "utf8");
  await writeFile(mdPath, renderSummaryMarkdown(results, manifest), "utf8");
  return { results, jsonPath, mdPath };
}

/** Human-readable summary of a benchmark run: numbers plus claim verdicts. */
export function renderSummaryMarkdown(results: Results, manifest?: BenchmarkManifest): string {
  const s = results.summary;
  const e = results.environment;
  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;
  const signed = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;
  const lines: string[] = [];
  lines.push(`# skillclaim result: ${results.skill.name} (${results.agent})`);
  lines.push("");
  lines.push(`Source: ${e.skill.sourceRepo ?? "local"}${e.skill.sourceCommit ? ` @ \`${e.skill.sourceCommit}\`` : ""}${e.skill.license ? ` (${e.skill.license})` : ""}`);
  lines.push("");
  lines.push("## Environment");
  lines.push("");
  lines.push(`- Date: ${e.date}`);
  lines.push(`- Skill: ${e.skill.name}, SKILL.md sha256 \`${e.skill.sha256}\`${e.skill.sourceCommit ? `, commit \`${e.skill.sourceCommit}\`` : ""}`);
  lines.push(`- Agent: ${e.agent.name} (${e.agent.version}), model: ${e.model ?? "n/a"}, temperature: ${e.temperature ?? "n/a"}`);
  lines.push(`- Node: ${e.node}, machine: ${e.machine}, ${e.platform} ${e.release} ${e.arch}, CPU: ${e.cpuModel}`);
  lines.push(`- Design: ${e.runs} run(s) per arm per task, arms: ${(e.arms ?? ["skill", "none"]).join(", ")}, seed ${e.seed}, ${results.tasks.length} task(s), ${s.pairs} pairs`);
  if (manifest) lines.push(`- Reproduce: \`${manifest.reproduce}\``);
  if (s.triggers) lines.push(`- Trigger rate (skill arm): ${(s.triggers.rate === null ? "n/a" : pct(s.triggers.rate))} (${s.triggers.triggered}/${s.triggers.skillRuns} triggered, ${s.triggers.unknown} unknown)`);
  if (s.loads) lines.push(`- Plugin loaded (skill arm): ${(s.loads.rate === null ? "n/a" : pct(s.loads.rate))} (${s.loads.loaded}/${s.loads.skillRuns} loaded, ${s.loads.unknown} unknown)`);
  if (s.promptTokens) lines.push(`- Prompt tokens (cl100k instruction tokens per arm): skill ${s.promptTokens.skill}, placebo ${s.promptTokens.placebo}, none ${s.promptTokens.none}`);
  if (s.promptLeak) lines.push(`- Prompt leak check: ${s.promptLeak.checked}/${s.promptLeak.tasks} task prompts checked against answer terms, ${s.promptLeak.clean ? "clean" : `leaks in ${s.promptLeak.leakedTasks.join(", ")}`}`);
  if (results.preregistration) lines.push(`- Pre-registration: manifest sha256 \`${results.preregistration.manifestSha256}\` (${results.preregistration.manifestPath})`);
  lines.push("");
  lines.push("## Pass rate");
  lines.push("");
  const hasPlacebo = !!s.placebo;
  lines.push(`| Task | Pairs | Pass none |${hasPlacebo ? " Pass placebo |" : ""} Pass skill | Skill vs none |${hasPlacebo ? " Skill vs placebo |" : ""} 95% CI (skill vs none) |`);
  lines.push(`| --- | ---: | ---: |${hasPlacebo ? " ---: |" : ""} ---: | ---: |${hasPlacebo ? " --- |" : ""} --- |`);
  const ci = (v: [number, number] | null) => (v ? `[${pct(v[0])}, ${pct(v[1])}]` : "n/a");
  for (const t of s.perTask) {
    lines.push(`| ${t.taskId} | ${t.pairs} | ${t.withoutPass}/${t.pairs} |${hasPlacebo ? ` ${t.placeboPass}/${t.placeboPairs} |` : ""} ${t.withPass}/${t.pairs} | ${signed(t.diff * 100)} |${hasPlacebo ? ` ${t.skillVsPlacebo ? signed(t.skillVsPlacebo.diff * 100) : "n/a"} |` : ""} ${ci(t.ci95)} |`);
  }
  lines.push(`| ALL | ${s.pairs} | ${s.passes.withoutSkill}/${s.pairs} |${hasPlacebo ? ` ${s.placebo!.passes}/${s.placebo!.pairs} |` : ""} ${s.passes.withSkill}/${s.pairs} | ${signed(s.passRate.diff * 100)} |${hasPlacebo ? ` ${signed(s.placebo!.skillVsPlacebo.diff * 100)} |` : ""} ${ci(s.passRate.ci95)} |`);
  lines.push("");
  if (hasPlacebo) {
    const placeboKind = e.skillLayout === "none"
      ? "same harness and prompt without the tool or plugin"
      : "a length-matched neutral instruction text (same instruction word count, no skill content or scripts)";
    lines.push(`Placebo control: ${placeboKind} ran with the same prompt and tasks. Placebo pass rate ${pct(s.placebo!.passRate)} (${s.placebo!.passes}/${s.placebo!.pairs}); skill vs placebo diff ${signed(s.placebo!.skillVsPlacebo.diff * 100)} ${ci(s.placebo!.skillVsPlacebo.ci95)}, interval ${s.placebo!.skillVsPlacebo.ci95 && s.placebo!.skillVsPlacebo.ci95[0] > 0 ? "above" : s.placebo!.skillVsPlacebo.ci95 && s.placebo!.skillVsPlacebo.ci95[1] < 0 ? "below" : "including"} zero.`);
    lines.push("");
  }
  const completedRuns = results.runsData.filter((r) => r.agentExitCode === 0);
  if (results.runsData.length > 0 && completedRuns.length === 0) {
    const firstError = results.runsData.find((r) => r.error)?.error ?? "unknown error";
    lines.push(`**No run completed.** Every agent call failed (${firstError}), so the harness verdict above compares zero passes with zero passes and says nothing about the claim. The claims are reported as untestable.`);
    lines.push("");
  }
  lines.push(`Harness verdict (pass-rate lift with skill vs without): ${s.verdict}. ${s.verdictNote}`);
  lines.push("");

  lines.push("## Cost per run");
  lines.push("");
  lines.push("| Metric | Without skill | With skill | Diff |");
  lines.push("| --- | ---: | ---: | ---: |");
  const m = s.metrics;
  const row = (label: string, stat: typeof m.durationMs, fmt: (v: number) => string) => {
    if (!stat) {
      lines.push(`| ${label} | n/a | n/a | n/a |`);
      return;
    }
    lines.push(`| ${label} | ${fmt(stat.withoutMean)} | ${fmt(stat.withMean)} | ${stat.diff > 0 ? "+" : ""}${fmt(stat.diff)} |`);
  };
  row("Wall time (ms)", m.durationMs, (v) => v.toFixed(0));
  row("Tokens in", m.tokensIn, (v) => v.toFixed(0));
  row("Tokens out", m.tokensOut, (v) => v.toFixed(0));
  row("Cost (USD)", m.costUsd, (v) => v.toFixed(4));
  lines.push("");

  lines.push("## Raw runs");
  lines.push("");
  lines.push("| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |");
  lines.push("| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |");
  for (const r of results.runsData) {
    lines.push(`| ${r.taskId} | ${r.run} | ${r.arm === "skill" ? "skill" : r.arm === "placebo" ? "placebo" : "none"} | ${r.passed ? "pass" : "fail"} | ${r.durationMs} | ${r.tokensIn ?? "-"} | ${r.tokensOut ?? "-"} | ${r.costUsd === null ? "-" : r.costUsd.toFixed(4)} |`);
  }
  lines.push("");

  if (results.claim) {
    lines.push("## Claim verdicts");
    lines.push("");
    lines.push("| Claim | Verdict | Measured | Expected | n | Quote |");
    lines.push("| --- | --- | --- | --- | ---: | --- |");
    for (const v of results.claim.verdicts) {
      const measured = v.observed === null || v.observed === undefined ? "-" : String(v.observed);
      const expected = v.op ? `${v.op} ${v.expected} (tol ${v.tolerance ?? 0})` : v.reason ? "untestable here" : "-";
      const quote = v.quote.replaceAll("|", "\\|").replace(/\s+/g, " ").slice(0, 110);
      lines.push(`| ${v.id} | ${v.verdict} | ${measured} | ${expected} | n=${v.pairs ?? "-"} | "${quote}" |`);
    }
    lines.push("");
    for (const v of results.claim.verdicts) {
      if (v.reason) lines.push(`- **${v.id}** (${v.verdict}): ${v.reason}`);
    }
    if (results.claim.verdicts.some((v) => v.reason)) lines.push("");
  }

  lines.push("## Verify");
  lines.push("");
  lines.push("```bash");
  lines.push(`node dist/cli.js verify results/${results.skill.name}-${results.agent}.json`);
  lines.push("```");
  lines.push("");
  return lines.join("\n");
}

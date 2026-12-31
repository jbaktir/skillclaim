import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { commandAdapter } from "../src/agents/command.js";
import { runSuite } from "../src/runner.js";
import { loadTasks } from "../src/tasks.js";
import type { Results } from "../src/types.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = path.join(root, "fixtures");
const fakeAgent = path.join(fixtures, "fake-agent.mjs");
const agentCmd = `node ${JSON.stringify(fakeAgent)}`;

async function withTempDir<T>(fn: (dir: string) => Promise<T>): Promise<T> {
  const dir = await mkdtemp(path.join(tmpdir(), "skillclaim-test-"));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

test("loadTasks reads prompts and checks from task folders", () => {
  const tasks = loadTasks(path.join(fixtures, "fixture-tasks"));
  assert.deepEqual(
    tasks.map((t) => t.id),
    ["task-01-csv-escape", "task-02-average-empty"],
  );
  assert.match(tasks[0].prompt, /csvEscape/);
  assert.match(tasks[0].check, /check\.mjs/);
});

test("paired run: skill helps on the fixture repo, writes results.json and report.html", async () => {
  await withTempDir(async (outDir) => {
    const results: Results = await runSuite({
      skillDir: path.join(fixtures, "fixture-skill"),
      tasksDir: path.join(fixtures, "fixture-tasks"),
      repoDir: path.join(fixtures, "fixture-repo"),
      agent: commandAdapter(agentCmd),
      runs: 4,
      seed: 11,
      timeoutMs: 30000,
      checkTimeoutMs: 15000,
      outDir,
      quiet: true,
    });

    // 2 tasks x 4 runs x 3 arms = 24 runs, 8 pairs (skill vs none)
    assert.equal(results.runsData.length, 24);
    assert.equal(results.summary.pairs, 8);
    assert.equal(results.summary.passes.withSkill, 8);
    assert.equal(results.summary.passes.withoutSkill, 4);
    assert.equal(results.summary.passRate.diff, 0.5);
    assert.ok(results.summary.passRate.ci95);
    assert.ok(results.summary.passRate.ci95![0] > 0);
    assert.equal(results.summary.verdict, "helped");

    // placebo arm: empty skill folder, same prompt and tasks
    assert.ok(results.summary.placebo);
    assert.equal(results.summary.placebo!.pairs, 8);
    assert.equal(results.summary.placebo!.passes, 4);
    assert.equal(results.summary.placebo!.skillVsPlacebo.diff, 0.5);
    assert.ok(results.summary.placebo!.skillVsPlacebo.ci95![0] > 0);
    assert.equal(results.summary.perTask[0].placeboPass, 4);

    const byTask = Object.fromEntries(results.summary.perTask.map((t) => [t.taskId, t]));
    assert.equal(byTask["task-01-csv-escape"].withPass, 4);
    assert.equal(byTask["task-01-csv-escape"].withoutPass, 4);
    assert.equal(byTask["task-02-average-empty"].withPass, 4);
    assert.equal(byTask["task-02-average-empty"].withoutPass, 0);

    // metric extraction from the fake agent's SKILLCLAIM_USAGE line
    assert.ok(results.summary.metrics.durationMs);
    assert.equal(results.summary.metrics.durationMs!.pairs, 8);
    assert.equal(results.summary.metrics.tokensIn!.withMean, 320);
    assert.equal(results.summary.metrics.tokensIn!.withoutMean, 130);
    assert.ok(results.summary.metrics.costUsd!.diff > 0);

    // each task/run group has exactly one run per arm
    for (const task of results.tasks) {
      for (let run = 1; run <= 4; run++) {
        const group = results.runsData.filter((r) => r.taskId === task.id && r.run === run);
        assert.equal(group.length, 3);
        assert.deepEqual(group.map((r) => r.arm).sort(), ["none", "placebo", "skill"]);
        assert.deepEqual(group.filter((r) => r.withSkill).map((r) => r.arm), ["skill"]);
      }
    }

    const resultsPath = path.join(outDir, "results.json");
    const reportPath = path.join(outDir, "report.html");
    assert.ok(existsSync(resultsPath));
    assert.ok(existsSync(reportPath));
    const saved = JSON.parse(await readFile(resultsPath, "utf8")) as Results;
    assert.equal(saved.tool, "skillclaim");
    assert.equal(saved.schema, 2);
    assert.match(saved.environment.skill.sha256, /^[0-9a-f]{64}$/);
    assert.equal(saved.summary.verdict, "helped");
    const html = await readFile(reportPath, "utf8");
    assert.match(html, /fixture-skill/);
    assert.match(html, /task-02-average-empty/);
  });
});

test("pair order is deterministic for a fixed seed", async () => {
  await withTempDir(async (outDir) => {
    const base = {
      skillDir: path.join(fixtures, "fixture-skill"),
      tasksDir: path.join(fixtures, "fixture-tasks"),
      repoDir: path.join(fixtures, "fixture-repo"),
      agent: commandAdapter(agentCmd),
      runs: 1,
      seed: 123,
      timeoutMs: 30000,
      checkTimeoutMs: 15000,
      outDir,
      quiet: true,
    };
    const a = await runSuite(base);
    const b = await runSuite(base);
    const orderA = a.runsData.map((r) => `${r.taskId}:${r.arm}`);
    const orderB = b.runsData.map((r) => `${r.taskId}:${r.arm}`);
    assert.deepEqual(orderA, orderB);
    // order counter stays sequential
    assert.deepEqual(
      a.runsData.map((r) => r.order),
      a.runsData.map((_, i) => i + 1),
    );
  });
});

test("an agent that fails only when the skill is present reports negative lift", async () => {
  const prev = process.env.FAKE_AGENT_MODE;
  process.env.FAKE_AGENT_MODE = "hurt";
  try {
    await withTempDir(async (outDir) => {
      const results = await runSuite({
        skillDir: path.join(fixtures, "fixture-skill"),
        tasksDir: path.join(fixtures, "fixture-tasks"),
        repoDir: path.join(fixtures, "fixture-repo"),
        agent: commandAdapter(agentCmd),
        runs: 2,
        seed: 5,
        timeoutMs: 30000,
        checkTimeoutMs: 15000,
        outDir,
        quiet: true,
      });
      assert.equal(results.summary.pairs, 4);
      assert.ok(results.summary.passRate.diff < 0);
      assert.ok(results.summary.passes.withSkill < results.summary.passes.withoutSkill);
      const failed = results.runsData.filter((r) => !r.passed);
      assert.ok(failed.length > 0);
      assert.ok(failed.every((r) => r.error && r.checkExitCode !== 0));
    });
  } finally {
    if (prev === undefined) delete process.env.FAKE_AGENT_MODE;
    else process.env.FAKE_AGENT_MODE = prev;
  }
});

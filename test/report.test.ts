import assert from "node:assert/strict";
import { test } from "node:test";
import { renderHtml, renderTerminal } from "../src/report.js";
import type { Results } from "../src/types.js";

function sampleResults(): Results {
  return {
    tool: "skillclaim",
    version: "0.1.0",
    generatedAt: "2026-01-01T00:00:00.000Z",
    environment: {
      date: "2026-01-01T00:00:00.000Z",
      node: "v22.0.0",
      platform: "linux",
      release: "6.0.0",
      arch: "x64",
      machine: "test-box",
      cpuModel: "test cpu",
      agent: { name: "command", version: "command: test" },
      model: null,
      temperature: null,
      seed: 42,
      runs: 3,
      arms: ["skill", "placebo", "none"],
      promptMode: "mention",
      skillLayout: "single",
      skill: { name: "demo-skill", sha256: "b".repeat(64), sourceRepo: null, sourceCommit: null, license: null },
    },
    skill: { name: "demo-skill", dir: "/tmp/demo-skill" },
    repo: "/tmp/repo",
    tasksDir: "/tmp/tasks",
    agent: "command",
    runs: 3,
    seed: 42,
    tasks: [{ id: "task-a" }, { id: "task-b" }],
    runsData: [
      {
        taskId: "task-a",
        run: 1,
        arm: "skill",
        withSkill: true,
        order: 1,
        passed: true,
        checkExitCode: 0,
        agentExitCode: 0,
        timedOut: false,
        durationMs: 1200,
        tokensIn: 300,
        tokensOut: 100,
        costUsd: 0.002,
      },
      {
        taskId: "task-a",
        run: 1,
        arm: "none",
        withSkill: false,
        order: 2,
        passed: false,
        checkExitCode: 1,
        agentExitCode: 0,
        timedOut: false,
        durationMs: 900,
        tokensIn: 100,
        tokensOut: 50,
        costUsd: 0.001,
        error: "check exited with code 1",
      },
    ],
    summary: {
      pairs: 3,
      passes: { withSkill: 3, withoutSkill: 1 },
      passRate: { withSkill: 1, withoutSkill: 1 / 3, diff: 2 / 3, ci95: [0.1, 0.95] },
      metrics: {
        durationMs: { pairs: 3, withMean: 1200, withoutMean: 900, diff: 300, ci95: [10, 500] },
        tokensIn: { pairs: 3, withMean: 300, withoutMean: 100, diff: 200, ci95: [150, 250] },
        tokensOut: null,
        costUsd: { pairs: 3, withMean: 0.002, withoutMean: 0.001, diff: 0.001, ci95: [0.0005, 0.0015] },
      },
      perTask: [
        {
          taskId: "task-a",
          pairs: 3,
          withPass: 3,
          withoutPass: 1,
          passRateWith: 1,
          passRateWithout: 1 / 3,
          diff: 2 / 3,
          ci95: [0.1, 0.95],
          durationMs: { pairs: 3, withMean: 1200, withoutMean: 900, diff: 300, ci95: [10, 500] },
          placeboPairs: 3,
          placeboPass: 1,
          passRatePlacebo: 1 / 3,
          skillVsPlacebo: { pairs: 3, aPass: 3, bPass: 1, passRateA: 1, passRateB: 1 / 3, diff: 2 / 3, ci95: [0.1, 0.95] },
        },
      ],
      placebo: {
        pairs: 3,
        passes: 1,
        passRate: 1 / 3,
        skillVsPlacebo: { pairs: 3, aPass: 3, bPass: 1, passRateA: 1, passRateB: 1 / 3, diff: 2 / 3, ci95: [0.1, 0.95] },
        metrics: {
          durationMs: { pairs: 3, withMean: 1200, withoutMean: 1100, diff: 100, ci95: [0, 200] },
          tokensIn: null,
          tokensOut: null,
          costUsd: null,
        },
      },
      verdict: "helped",
      verdictNote: "The 95% interval for the pass-rate difference is above zero.",
    },
  };
}

test("terminal report shows the table, metrics and verdict", () => {
  const out = renderTerminal(sampleResults());
  assert.match(out, /task-a/);
  assert.match(out, /Pass rate:/);
  assert.match(out, /Verdict: helped/);
  assert.match(out, /Placebo: 33.3% pass/);
  assert.match(out, /Skill vs placebo|skill vs placebo/i);
  assert.match(out, /tokens out\s+n\/a/);
  assert.match(out, /wall time/);
  assert.match(out, /cost USD/);
});

test("HTML report is self-contained and escapes content", () => {
  const results = sampleResults();
  results.skill.name = 'demo <script> "skill"';
  const html = renderHtml(results);
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<style>/);
  assert.doesNotMatch(html, /<script/);
  assert.doesNotMatch(html, /https?:\/\//);
  assert.doesNotMatch(html, /<link /);
  assert.match(html, /demo &lt;script&gt; &quot;skill&quot;/);
  assert.match(html, /helped/);
  assert.match(html, /Placebo pass rate/);
  assert.match(html, /task-a/);
  assert.match(html, /No telemetry/);
});

test("HTML report marks missing metrics as not reported", () => {
  const html = renderHtml(sampleResults());
  assert.match(html, /not reported by this agent/);
});

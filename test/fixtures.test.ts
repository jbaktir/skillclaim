// Runs the checked-in examples for the two extension points:
// - adding a skill: fixtures/fixture-skill + fixtures/fixture-tasks + fixtures/fixture-repo
// - adding an adapter: the command adapter with fixtures/fake-agent.mjs
// This is the same command the README shows and scripts/gate.sh runs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("fixture example: a custom skill and the command adapter run end to end", () => {
  const out = mkdtempSync(path.join(tmpdir(), "skillclaim-fixture-"));
  try {
    execFileSync(
      process.execPath,
      [
        "--import",
        "tsx",
        path.join(root, "src", "cli.ts"),
        "run",
        path.join(root, "fixtures", "fixture-skill"),
        "--repo",
        path.join(root, "fixtures", "fixture-repo"),
        "--tasks",
        path.join(root, "fixtures", "fixture-tasks"),
        "--agent",
        "command",
        "--agent-cmd",
        `node ${path.join(root, "fixtures", "fake-agent.mjs")}`,
        "--runs",
        "2",
        "--seed",
        "42",
        "--out",
        out,
        "--quiet",
      ],
      { cwd: root, timeout: 120000 },
    );
    assert.ok(existsSync(path.join(out, "results.json")), "results.json written");
    assert.ok(existsSync(path.join(out, "report.html")), "report.html written");
    const r = JSON.parse(readFileSync(path.join(out, "results.json"), "utf8"));
    assert.equal(r.schema, 2);
    assert.deepEqual(r.environment.arms, ["skill", "placebo", "none"]);
    assert.equal(r.runsData.length, 12);
    assert.equal(r.summary.pairs, 4);
    assert.equal(r.summary.passRate.diff, 0.5);
    assert.equal(r.summary.placebo.skillVsPlacebo.diff, 0.5);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

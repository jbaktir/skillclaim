import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { commandAdapter } from "../src/agents/command.js";
import { evaluateClaim, measureClaim } from "../src/claims.js";
import { runSuite } from "../src/runner.js";
import type { ClaimDef, Results } from "../src/types.js";
import { verifyResultFile, verifyResults } from "../src/verify.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtures = path.join(root, "fixtures");
const agentCmd = `node ${JSON.stringify(path.join(fixtures, "fake-agent.mjs"))}`;

async function demoResults(): Promise<Results> {
  const outDir = await mkdtemp(path.join(tmpdir(), "skillclaim-verify-"));
  try {
    return await runSuite({
      skillDir: path.join(fixtures, "fixture-skill"),
      tasksDir: path.join(fixtures, "fixture-tasks"),
      repoDir: path.join(fixtures, "fixture-repo"),
      agent: commandAdapter(agentCmd),
      runs: 2,
      seed: 42,
      timeoutMs: 30000,
      checkTimeoutMs: 15000,
      outDir,
      quiet: true,
      skillSource: { repo: "https://example.test/fixture-skill", commit: "a".repeat(40), license: "MIT" },
    });
  } finally {
    await rm(outDir, { recursive: true, force: true });
  }
}

test("results carry an environment block with skill hash, agent version and seed", async () => {
  const r = await demoResults();
  assert.equal(r.schema, 2);
  assert.equal(r.edition, 2);
  assert.deepEqual(r.environment.arms, ["skill", "placebo", "none"]);
  assert.equal(r.environment.promptMode, "mention");
  assert.equal(r.environment.date, r.generatedAt);
  assert.equal(r.environment.seed, 42);
  assert.equal(r.environment.runs, 2);
  assert.match(r.environment.skill.sha256, /^[0-9a-f]{64}$/);
  assert.equal(r.environment.skill.sourceCommit, "a".repeat(40));
  assert.equal(r.environment.skill.license, "MIT");
  assert.equal(r.environment.agent.name, "command");
  assert.ok(r.environment.agent.version.includes("fake-agent.mjs"));
  assert.equal(r.environment.model, null);
  assert.ok(r.environment.node.startsWith("v"));
  assert.ok(r.environment.machine.length > 0);
});

test("verify passes on a fresh results file and reports the verdict", async () => {
  const r = await demoResults();
  assert.deepEqual(verifyResults(r), []);
  const check = verifyResultFile(r);
  assert.equal(check.ok, true);
  assert.match(check.message, /OK: 12 raw runs, 4 pairs/);
});

test("verify fails when a stored number or a raw run does not match", async () => {
  const r = await demoResults();

  const badSummary = JSON.parse(JSON.stringify(r)) as Results;
  badSummary.summary.passRate.diff = 0.99;
  const p1 = verifyResults(badSummary);
  assert.ok(p1.some((p) => p.includes("summary.passRate")));

  const badRuns = JSON.parse(JSON.stringify(r)) as Results;
  badRuns.runsData[0].passed = !badRuns.runsData[0].passed;
  const p2 = verifyResults(badRuns);
  assert.ok(p2.length > 0);

  const noEnv = JSON.parse(JSON.stringify(r)) as Results;
  delete (noEnv as Partial<Results>).environment;
  const p3 = verifyResults(noEnv);
  assert.ok(p3.some((p) => p.includes("environment block is missing")));

  const missingPair = JSON.parse(JSON.stringify(r)) as Results;
  missingPair.runsData.pop();
  assert.ok(verifyResults(missingPair).some((p) => p.includes("one run per arm")));
});

test("claims are evaluated from summary numbers and verified against raw runs", async () => {
  const r = await demoResults();
  const claims: ClaimDef[] = [
    {
      id: "supported-claim",
      quote: "the fixture skill helps by 50 points",
      source: "test",
      dateRead: "2026-12-31",
      testable: true,
      test: { metric: "passRateDiff", op: ">=", expected: 0.5, tolerance: 0, description: "diff >= 0.5" },
    },
    {
      id: "failed-claim",
      quote: "the fixture skill helps by 90 points",
      source: "test",
      dateRead: "2026-12-31",
      testable: true,
      test: { metric: "passRateDiff", op: ">=", expected: 0.9, tolerance: 0, description: "diff >= 0.9" },
    },
    {
      id: "token-claim",
      quote: "tokens go down with the skill",
      source: "test",
      dateRead: "2026-12-31",
      testable: true,
      test: { metric: "tokensOutReductionPct", op: ">=", expected: 10, tolerance: 0, description: "fewer output tokens" },
    },
    {
      id: "untestable-claim",
      quote: "needs a paid API",
      source: "test",
      dateRead: "2026-12-31",
      testable: false,
      reason: "needs a paid API",
    },
  ];
  assert.equal(measureClaim("passRateDiff", r.summary), 0.5);
  assert.equal(measureClaim("passRateWith", r.summary, ["task-02-average-empty"]), 1);
  // edition 2: 4 pairs and 2 tasks are too small, so testable claims are inconclusive
  assert.equal(evaluateClaim(claims[0], r).verdict, "inconclusive");
  assert.equal(evaluateClaim(claims[1], r).verdict, "inconclusive");
  // fake agent reports more tokens with the skill, so the token claim is not supported (but small sample)
  const tokenVerdict = evaluateClaim(claims[2], r);
  assert.equal(tokenVerdict.verdict, "inconclusive");
  assert.ok((tokenVerdict.observed ?? 0) < 0);
  assert.equal(evaluateClaim(claims[3], r).verdict, "untestable");

  r.claim = { skill: "fixture-skill", sourceCommit: "a".repeat(40), claims, verdicts: claims.map((c) => evaluateClaim(c, r)) };
  assert.deepEqual(verifyResults(r), []);
  const tampered = JSON.parse(JSON.stringify(r)) as Results;
  tampered.claim!.verdicts[1].verdict = "supported";
  assert.ok(verifyResults(tampered).some((p) => p.includes("claim failed-claim verdict")));
});

test("claims are untestable when a with-skill run failed at the agent", async () => {
  const r = await demoResults();
  const down = JSON.parse(JSON.stringify(r)) as Results;
  for (const run of down.runsData) {
    run.agentExitCode = 1;
    run.error = "model endpoint unreachable";
  }
  const claim: ClaimDef = {
    id: "needs-model",
    quote: "needs a model",
    source: "test",
    dateRead: "2026-12-31",
    testable: true,
    test: { metric: "passRateWith", op: ">=", expected: 1, tolerance: 0, description: "all pass" },
  };
  const verdict = evaluateClaim(claim, down);
  assert.equal(verdict.verdict, "untestable");
  assert.match(verdict.reason ?? "", /model endpoint unreachable/);
});

test("verify CLI exits 1 on a mismatch", async () => {
  const r = await demoResults();
  const dir = await mkdtemp(path.join(tmpdir(), "skillclaim-cli-"));
  try {
    const file = path.join(dir, "results.json");
    const bad = JSON.parse(JSON.stringify(r)) as Results;
    bad.summary.verdict = "hurt";
    const { writeFile } = await import("node:fs/promises");
    await writeFile(file, JSON.stringify(bad), "utf8");
    const { spawnSync } = await import("node:child_process");
    const dist = path.join(root, "dist", "cli.js");
    const res = spawnSync(process.execPath, [dist, "verify", file], { encoding: "utf8" });
    assert.equal(res.status, 1);
    assert.match(res.stderr, /does not match the raw runs/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("benchmark manifest and lock are valid JSON with pinned commits", async () => {
  const lock = JSON.parse(await readFile(path.join(root, "benchmarks", "lock.json"), "utf8"));
  for (const name of ["caveman", "headroom", "superpowers"]) {
    assert.match(lock.skills[name].commit, /^[0-9a-f]{40}$/);
    const manifest = JSON.parse(await readFile(path.join(root, "benchmarks", name, "manifest.json"), "utf8"));
    assert.equal(manifest.source.commit, lock.skills[name].commit);
    assert.ok(manifest.claims.length > 0);
    for (const claim of manifest.claims) {
      assert.ok(claim.quote.length > 0);
      assert.ok(claim.source.length > 0);
      assert.ok(claim.dateRead.length > 0);
      if (claim.testable) assert.ok(claim.test, `${claim.id} needs a test`);
      else assert.ok(claim.reason, `${claim.id} needs a reason`);
    }
  }
});

test("pre-registration: verify fails when the manifest changed after the run", async () => {
  const { createHash } = await import("node:crypto");
  const { mkdtempSync, writeFileSync } = await import("node:fs");
  const r = await demoResults();
  const dir = mkdtempSync(path.join(tmpdir(), "skillclaim-prereg-"));
  try {
    const manifest = path.join(dir, "manifest.json");
    const text = '{"skill":"fixture","claims":[]}\n';
    writeFileSync(manifest, text);
    r.preregistration = {
      manifestSha256: createHash("sha256").update(text).digest("hex"),
      manifestPath: manifest,
      hashedAt: new Date().toISOString(),
    };
    assert.deepEqual(verifyResults(r), []);
    writeFileSync(manifest, '{"skill":"fixture","claims":[{"id":"changed"}]}\n');
    const problems = verifyResults(r);
    assert.ok(problems.some((p) => p.includes("preregistration manifest hash mismatch")), JSON.stringify(problems));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

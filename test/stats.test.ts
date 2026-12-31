import assert from "node:assert/strict";
import { test } from "node:test";
import { pairedBootstrapCI, pairedPassDiffCI, wilson } from "../src/stats.js";

test("wilson gives a known 95% interval for 5 of 10", () => {
  const ci = wilson(5, 10);
  assert.ok(ci);
  assert.ok(Math.abs(ci[0] - 0.2366) < 0.001);
  assert.ok(Math.abs(ci[1] - 0.7634) < 0.001);
});

test("wilson returns null for an empty sample", () => {
  assert.equal(wilson(0, 0), null);
});

test("paired pass diff is positive and significant when the skill helps on every pair", () => {
  // 4 pairs where with-skill passes and without fails, 4 pairs where both fail
  const ci = pairedPassDiffCI(0, 4, 0, 4);
  assert.ok(ci);
  assert.equal(ci.diff, 0.5);
  assert.ok(ci.lower > 0, `expected lower > 0, got ${ci.lower}`);
  assert.ok(ci.upper <= 1);
  assert.ok(ci.lower <= ci.diff && ci.diff <= ci.upper);
});

test("paired pass diff is negative when the skill hurts on every pair", () => {
  const ci = pairedPassDiffCI(0, 0, 4, 4);
  assert.ok(ci);
  assert.equal(ci.diff, -0.5);
  assert.ok(ci.upper < 0, `expected upper < 0, got ${ci.upper}`);
});

test("paired pass diff includes zero when both arms are equal", () => {
  const ci = pairedPassDiffCI(4, 0, 0, 4);
  assert.ok(ci);
  assert.ok(ci.lower <= 0 && ci.upper >= 0);
});

test("paired pass diff returns null with no pairs", () => {
  assert.equal(pairedPassDiffCI(0, 0, 0, 0), null);
});

test("bootstrap CI is deterministic for a fixed seed and brackets the mean", () => {
  const diffs = [12, 18, 15, 11, 20, 17];
  const a = pairedBootstrapCI(diffs, 42);
  const b = pairedBootstrapCI(diffs, 42);
  assert.deepEqual(a, b);
  assert.ok(a);
  const mean = diffs.reduce((s, v) => s + v, 0) / diffs.length;
  assert.ok(Math.abs(a.diff - mean) < 1e-9);
  assert.ok(a.lower <= a.diff && a.diff <= a.upper);
});

test("bootstrap CI handles an empty list and a single value", () => {
  assert.equal(pairedBootstrapCI([], 42), null);
  assert.deepEqual(pairedBootstrapCI([5], 42), { diff: 5, lower: 5, upper: 5 });
});

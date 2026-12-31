import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeRunConfig, RUN_DEFAULTS } from "../src/config.ts";

test("empty run block gets the documented defaults", () => {
  const warnings: string[] = [];
  const cfg = normalizeRunConfig({}, (m) => warnings.push(m));
  assert.deepEqual(cfg, RUN_DEFAULTS);
  assert.equal(warnings.length, 0);
});

test("valid optional values are kept", () => {
  const warnings: string[] = [];
  const cfg = normalizeRunConfig(
    {
      promptMode: "none",
      skillLayout: "skills-dir",
      placebo: false,
      runs: 5,
      seed: 7,
      timeoutMs: 1000,
      checkTimeoutMs: 500,
      contextLimit: 16384,
      outputLimit: 2048,
    },
    (m) => warnings.push(m),
  );
  assert.equal(cfg.promptMode, "none");
  assert.equal(cfg.skillLayout, "skills-dir");
  assert.equal(cfg.placebo, false);
  assert.equal(cfg.runs, 5);
  assert.equal(cfg.seed, 7);
  assert.equal(cfg.timeoutMs, 1000);
  assert.equal(cfg.checkTimeoutMs, 500);
  assert.equal(cfg.contextLimit, 16384);
  assert.equal(cfg.outputLimit, 2048);
  assert.equal(warnings.length, 0);
});

test("a bad optional value falls back with one warning", () => {
  const warnings: string[] = [];
  const cfg = normalizeRunConfig({ promptMode: "shout" }, (m) => warnings.push(m));
  assert.equal(cfg.promptMode, "mention");
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /run\.promptMode "shout" is not "mention" or "none"; using "mention"/);
});

test("each bad optional value warns once and falls back", () => {
  const cases: Array<[keyof typeof RUN_DEFAULTS, unknown, unknown]> = [
    ["skillLayout", "tree", "single"],
    ["placebo", "yes", true],
    ["runs", 0, 1],
    ["seed", "abc", 42],
    ["timeoutMs", -5, 300000],
    ["checkTimeoutMs", "fast", 60000],
    ["contextLimit", 0, 32768],
    ["outputLimit", null, 4096],
  ];
  for (const [key, raw, expected] of cases) {
    const warnings: string[] = [];
    const cfg = normalizeRunConfig({ [key]: raw }, (m) => warnings.push(m));
    assert.equal(cfg[key], expected, key);
    assert.equal(warnings.length, 1, key);
    assert.match(warnings[0], new RegExp(`run\\.${key}`));
  }
});

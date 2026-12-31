import { test } from "node:test";
import assert from "node:assert/strict";
import { makeNeutralInstruction } from "../src/placebo.js";
import { countTokens } from "../src/tokenizer.js";

test("tokenizer is cl100k_base", () => {
  assert.equal(countTokens("Hello world, this is a test."), 8);
});

test("neutral placebo matches skill token count within 2%", () => {
  for (const target of [80, 250, 1800, 4500]) {
    const text = makeNeutralInstruction("demo-skill", target);
    const got = countTokens(text);
    const pct = (Math.abs(got - target) / target) * 100;
    assert.ok(pct <= 2, `target ${target}, got ${got} (${pct.toFixed(2)}%)`);
    assert.match(text, /name: demo-skill/);
  }
});

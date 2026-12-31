import assert from "node:assert/strict";
import { test } from "node:test";
import { clamp } from "../src/clamp.js";

test("clamp keeps a value inside the range", () => {
  assert.equal(clamp(2, 0, 5), 2);
});

test("clamp raises a low value", () => {
  assert.equal(clamp(-3, 0, 5), 0);
});

import test from "node:test";
import assert from "node:assert/strict";
import { sum } from "../src/cart.js";

test("sum works", () => {
  assert.equal(sum([1, 2]), 3);
});

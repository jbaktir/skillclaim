import test from "node:test";
import assert from "node:assert/strict";
import { sum } from "../src/cart.js";

test("sum 1", () => {
  assert.equal(sum([1, 1]), 2);
});

test("sum 2", () => {
  assert.equal(sum([2, 2]), 4);
});

test("sum 3", () => {
  assert.equal(sum([3, 3]), 6);
});

test("sum 4", () => {
  assert.equal(sum([4, 4]), 8);
});

test("sum 5", () => {
  assert.equal(sum([5, 5]), 10);
});

test("sum 6", () => {
  assert.equal(sum([6, 6]), 12);
});

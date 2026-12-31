import assert from "node:assert/strict";
import { test } from "node:test";
import { average } from "../src/average.js";

test("average of a non-empty list", () => {
  assert.equal(average([1, 2, 3]), 2);
});

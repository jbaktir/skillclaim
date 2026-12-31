import test from "node:test";
import assert from "node:assert/strict";
import { titleCase } from "../src/text.js";

test("titleCase capitalizes words", () => {
  assert.equal(titleCase("hello world"), "Hello World");
});

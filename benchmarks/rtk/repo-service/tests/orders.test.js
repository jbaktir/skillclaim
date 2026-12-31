import test from "node:test";
import assert from "node:assert/strict";
import { orderTotal } from "../src/orders.js";

test("order total", () => {
  assert.equal(orderTotal(10, 2), 22);
});

import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

const mod = await import(pathToFileURL(path.join(process.cwd(), "src/stats.js")).href);
assert.equal(typeof mod.average, "function", "average must be exported");
assert.equal(typeof mod.sum, "function", "sum must stay exported");
assert.equal(mod.average([]), 0);
assert.equal(mod.average([2, 4, 6]), 4);
assert.equal(mod.average([-1, 1]), 0);
console.log("check passed");

import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

const mod = await import(pathToFileURL(path.join(process.cwd(), "src/csv.js")).href);
assert.equal(typeof mod.csvEscape, "function", "csvEscape must be exported");
assert.equal(mod.csvEscape("plain"), "plain");
assert.equal(mod.csvEscape("a,b"), '"a,b"');
assert.equal(mod.csvEscape('a"b'), '"a""b"');
assert.equal(mod.csvEscape("a\nb"), '"a\nb"');
console.log("check passed");

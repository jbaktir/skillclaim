// docs/CLAIMS.md is generated from results/*.json. This test fails when the
// checked-in ledger differs from what the script would generate now.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");

test("docs/CLAIMS.md matches the ledger generated from results files", () => {
  const file = path.join(root, "docs", "CLAIMS.md");
  const resultsFile = path.join(root, "RESULTS.md");
  const stored = readFileSync(file, "utf8");
  const storedResults = readFileSync(resultsFile, "utf8");
  const out = execFileSync(process.execPath, [path.join(root, "scripts", "claims-ledger.mjs")], { cwd: root, encoding: "utf8" });
  assert.match(out, /Wrote .*CLAIMS\.md: \d+ claims/);
  const fresh = readFileSync(file, "utf8");
  assert.equal(stored, fresh, "docs/CLAIMS.md is stale; run node scripts/claims-ledger.mjs");
  assert.equal(storedResults, readFileSync(resultsFile, "utf8"), "RESULTS.md is stale; run node scripts/claims-ledger.mjs");
  const claimCount = (fresh.match(/^\| (?!Skill |---)/gm) ?? []).length;
  assert.ok(claimCount >= 20, `expected at least 20 claim rows, got ${claimCount}`);
});

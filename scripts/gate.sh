#!/usr/bin/env bash
# Local release gate: build, unit tests, and a dry run on the fixture repo
# with the deterministic fake agent (no model or network needed).
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== build =="
npm run build

echo "== tests =="
npm test

echo "== dry run on fixture repo =="
OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT

node dist/cli.js run fixtures/fixture-skill \
  --repo fixtures/fixture-repo \
  --tasks fixtures/fixture-tasks \
  --agent command \
  --agent-cmd "node $PWD/fixtures/fake-agent.mjs" \
  --runs 2 \
  --seed 42 \
  --out "$OUT" \
  --quiet

test -s "$OUT/results.json"
test -s "$OUT/report.html"

node -e '
const r = require(process.argv[1]);
if (r.tool !== "skilllift") throw new Error("bad tool field");
if (r.runsData.length !== 8) throw new Error("expected 8 runs, got " + r.runsData.length);
if (r.summary.pairs !== 4) throw new Error("expected 4 pairs");
if (r.summary.passRate.diff !== 0.5) throw new Error("expected diff 0.5, got " + r.summary.passRate.diff);
if (!r.summary.passRate.ci95) throw new Error("missing CI");
console.log("dry run ok: pairs=" + r.summary.pairs + " diff=" + r.summary.passRate.diff + " verdict=" + r.summary.verdict);
' "$OUT/results.json"

echo "GATE PASS"

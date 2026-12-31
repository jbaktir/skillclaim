#!/usr/bin/env bash
# Local release gate: build, unit tests, a dry run on the fixture repo with the
# deterministic fake agent, and the real headroom benchmark (deterministic local
# agent, no model) with verify. Needs python3 and, on a cold cache, GitHub access
# to fetch the pinned skill commit.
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
if (r.tool !== "skillclaim") throw new Error("bad tool field");
if (r.schema !== 1) throw new Error("bad schema field");
if (!r.environment || !r.environment.skill.sha256) throw new Error("missing environment block");
if (r.runsData.length !== 8) throw new Error("expected 8 runs, got " + r.runsData.length);
if (r.summary.pairs !== 4) throw new Error("expected 4 pairs");
if (r.summary.passRate.diff !== 0.5) throw new Error("expected diff 0.5, got " + r.summary.passRate.diff);
if (!r.summary.passRate.ci95) throw new Error("missing CI");
console.log("dry run ok: pairs=" + r.summary.pairs + " diff=" + r.summary.passRate.diff + " verdict=" + r.summary.verdict);
' "$OUT/results.json"

echo "== headroom benchmark =="
node dist/cli.js benchmark headroom --out "$OUT/results" --cache "$OUT/cache" --quiet
node dist/cli.js verify "$OUT/results/headroom-command.json"

node -e '
const r = require(process.argv[1]);
const v = Object.fromEntries(r.claim.verdicts.map((x) => [x.id, x.verdict]));
if (v["headroom-fewer-tokens"] !== "supported") throw new Error("token claim: " + v["headroom-fewer-tokens"]);
if (v["headroom-json-rows"] !== "supported") throw new Error("json claim: " + v["headroom-json-rows"]);
if (v["headroom-log-errors"] !== "not_supported") throw new Error("log claim: " + v["headroom-log-errors"]);
if (v["headroom-search-bm25"] !== "supported") throw new Error("search claim: " + v["headroom-search-bm25"]);
if (v["headroom-code-signatures"] !== "supported") throw new Error("code claim: " + v["headroom-code-signatures"]);
if (v["headroom-verbosity-output"] !== "untestable") throw new Error("verbosity claim: " + v["headroom-verbosity-output"]);
if (v["headroom-upstream-ratios"] !== "untestable") throw new Error("upstream claim: " + v["headroom-upstream-ratios"]);
if (r.environment.skill.sourceCommit !== "118466d7737ebc42806c331e44bd251b5222d59b") throw new Error("bad pinned commit");
console.log("benchmark ok: 12 pairs, claims=" + JSON.stringify(v));
' "$OUT/results/headroom-command.json"

echo "GATE PASS"

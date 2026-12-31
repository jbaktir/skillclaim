#!/usr/bin/env bash
# The one gate: build, unit tests, the README example on the checked-in fixture,
# the real headroom benchmark with verify, and verify of the committed results.
# CI calls this script. Needs Node 22+, python3, and GitHub access on a cold
# cache to fetch the pinned headroom commit.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== build =="
npm run build

echo "== unit tests =="
npm test

echo "== README example on the checked-in fixture =="
# Same command as the README "Run the example" block, with --out skillclaim-demo.
rm -rf skillclaim-demo
node dist/cli.js run fixtures/fixture-skill \
  --repo fixtures/fixture-repo \
  --tasks fixtures/fixture-tasks \
  --agent command \
  --agent-cmd "node $PWD/fixtures/fake-agent.mjs" \
  --runs 2 \
  --seed 42 \
  --out skillclaim-demo \
  --quiet

test -s skillclaim-demo/results.json
test -s skillclaim-demo/report.html

node -e '
const r = require(process.argv[1]);
if (r.tool !== "skillclaim") throw new Error("bad tool field");
if (r.schema !== 2) throw new Error("bad schema field");
if (!r.environment || !r.environment.skill.sha256) throw new Error("missing environment block");
if (r.environment.arms.join(",") !== "skill,placebo,none") throw new Error("missing placebo arm");
if (r.runsData.length !== 12) throw new Error("expected 12 runs (2 tasks x 2 runs x 3 arms), got " + r.runsData.length);
if (r.summary.pairs !== 4) throw new Error("expected 4 pairs");
if (r.summary.passRate.diff !== 0.5) throw new Error("expected diff 0.5, got " + r.summary.passRate.diff);
if (!r.summary.passRate.ci95) throw new Error("missing CI");
if (!r.summary.placebo || r.summary.placebo.pairs !== 4) throw new Error("missing placebo summary");
if (r.summary.placebo.skillVsPlacebo.diff !== 0.5) throw new Error("expected skill vs placebo diff 0.5");
console.log("fixture ok: pairs=" + r.summary.pairs + " diff=" + r.summary.passRate.diff + " placebo diff=" + r.summary.placebo.skillVsPlacebo.diff + " verdict=" + r.summary.verdict);
' "$PWD/skillclaim-demo/results.json"
rm -rf skillclaim-demo

echo "== headroom benchmark =="
OUT="$(mktemp -d)"
trap 'rm -rf "$OUT"' EXIT
node dist/cli.js benchmark headroom --out "$OUT/results" --cache "$OUT/cache" --quiet
node dist/cli.js verify "$OUT/results/headroom-command.json"

node -e '
const r = require(process.argv[1]);
const v = Object.fromEntries(r.claim.verdicts.map((x) => [x.id, x.verdict]));
for (const id of ["headroom-fewer-tokens", "headroom-json-rows", "headroom-log-errors", "headroom-search-bm25", "headroom-code-signatures", "headroom-context-window"]) {
  if (v[id] !== "supported") throw new Error(id + ": " + v[id]);
}
if (v["headroom-verbosity-output"] !== "untestable") throw new Error("verbosity claim: " + v["headroom-verbosity-output"]);
if (v["headroom-upstream-ratios"] !== "untestable") throw new Error("upstream claim: " + v["headroom-upstream-ratios"]);
if (r.edition !== 2) throw new Error("expected edition 2 results");
if (!r.summary.promptTokens) throw new Error("promptTokens missing");
const pt = r.summary.promptTokens;
if (pt.skill <= 0) throw new Error("expected nonzero skill prompt tokens");
const tokPct = (Math.abs(pt.placebo - pt.skill) / pt.skill) * 100;
if (tokPct > 2) throw new Error("placebo prompt tokens must be within 2% of skill, got " + tokPct.toFixed(2) + "%");
for (const run of r.runsData) {
  if (!run.promptTokensByArm || run.promptTokensByArm.skill !== pt.skill || run.promptTokensByArm.placebo !== pt.placebo) throw new Error("run promptTokensByArm missing or mismatched");
}
if (r.environment.skill.sourceCommit !== "118466d7737ebc42806c331e44bd251b5222d59b") throw new Error("bad pinned commit");
if (r.runsData.length !== 225) throw new Error("expected 225 runs (15 tasks x 5 runs x 3 arms), got " + r.runsData.length);
if (r.summary.pairs !== 75) throw new Error("expected 75 pairs, got " + r.summary.pairs);
if (!r.summary.placebo || r.summary.placebo.pairs !== 75) throw new Error("missing placebo pairs");
if (r.summary.placebo.passes !== 0) throw new Error("placebo should pass 0 tasks, got " + r.summary.placebo.passes);
if (r.summary.placebo.skillVsPlacebo.diff !== r.summary.passRate.diff) throw new Error("skill vs placebo diff should equal skill vs none diff");
console.log("benchmark ok: 75 pairs, placebo pass=" + r.summary.placebo.passes + "/" + r.summary.placebo.pairs + ", tokens=" + pt.skill + "/" + pt.placebo + ", claims=" + JSON.stringify(v));
' "$OUT/results/headroom-command.json"

echo "== verify committed results =="
node dist/cli.js verify results/headroom-command.json
node dist/cli.js verify results/caveman-openai.json
node dist/cli.js verify results/superpowers-opencode.json
node dist/cli.js verify results/rtk-command.json
node dist/cli.js verify results/graphify-command.json
node dist/cli.js verify results/ponytail-opencode.json
node dist/cli.js verify results/dcp-command.json
node dist/cli.js verify results/serena-command.json

 echo "== claim ledger =="
node scripts/claims-ledger.mjs --check

echo "GATE PASS"

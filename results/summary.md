> **Historical edition 2 summary.** Current claim table with `tasks`: [RESULTS.md](../RESULTS.md); full ledger: [docs/CLAIMS.md](../docs/CLAIMS.md); edition 3 report: [docs/EDITION3.md](../docs/EDITION3.md).

# skillclaim: benchmark summary

Date: 2026-12-31. Pinned SHAs: `benchmarks/lock.json`. Raw results: `results/*.json`
(each file passes `node dist/cli.js verify <file>`). Limits: [docs/LIMITS.md](../docs/LIMITS.md).
Edition 2 old-versus-new table: [docs/EDITION2.md](../docs/EDITION2.md). Full claim ledger: [docs/CLAIMS.md](../docs/CLAIMS.md).

Every run has three arms: **skill**, **placebo** (edition 2: a length-matched
neutral `SKILL.md` with the same instruction word count, no skill content or
scripts; old files used an empty skill folder) and **none** (no skill folder).
Claim tests compare the skill with the placebo; the plain pass-rate lift
compares the skill with no skill. Arm order is shuffled with seed 42.

Edition 2 defaults: 5 runs per arm, at least 3 tasks per claim, bootstrap 95%
interval on the pass-rate difference. A claim is **inconclusive** (not
supported) when n < 6 pairs, when it covers fewer than 3 tasks, or when the
interval crosses zero. Old results files keep their earlier verdicts and still
verify under the edition 1 rules.

| Skill | Source | Commit SHA | License | Run (current results) |
| --- | --- | --- | --- | --- |
| caveman | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | `95227c7c981aa64e97c2398cb3d704e2612fe4b7` | Apache-2.0 | Old run (edition 1), local qwen4, 2 tasks × 1 run/arm, seed 42 |
| headroom | [roman-ryzenadvanced/headroom-skill](https://github.com/roman-ryzenadvanced/headroom-skill) | `118466d7737ebc42806c331e44bd251b5222d59b` | Apache-2.0 | Edition 2 rerun, deterministic local agent, 5 tasks × 5 runs/arm, matched placebo, seed 42 |
| superpowers | [obra/superpowers](https://github.com/obra/superpowers) | `522986dabe61efd8bee711a6ffe30df679cf6195` | MIT | Edition 2 rerun, opencode + local qwen4, 2 tasks × 5 runs/arm, matched placebo, seed 42 |
| rtk | [rtk-ai/rtk](https://github.com/rtk-ai/rtk) | `33b7d8bbf049665a2092c3b2817087635f9ebe6f` | Apache-2.0 + BUSL-1.1 (uses only the Apache-2.0 rtk-oss binary) | Edition 2 rerun, rtk-oss v1.4.0 + opencode plugin, 9 tasks × 5 runs/arm, seed 42 |
| graphify | [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify) | `ceb04c798b4043608bfa890b1eb2483cd0abc16f` | Apache-2.0 | Old run (edition 1), graphifyy 0.9.139 CLI, no model, 4 tasks × 1 run/arm, seed 42 |
| ponytail | [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) | `c01848810e995f356b91dfcf5d1d24fa8c5dda67` | MIT | Old run (edition 1), opencode + local qwen4, 2 tasks × 1 run/arm, seed 42 |
| dcp | [Tarquinen/opencode-dynamic-context-pruning](https://github.com/Tarquinen/opencode-dynamic-context-pruning) | `4ceee97d8ad7dc1b776f13128a9e9a5fdd8d0d0a` | AGPL-3.0-or-later (not vendored; npm at run time) | Old run (edition 1), opencode 2.6.4 + local qwen4 through a logging proxy, 3 tasks × 1 run/arm, seed 42; plugin loaded, not triggered |
| serena | [oraios/serena](https://github.com/oraios/serena) | `8fbaa08f2eb668316f7e9261fb595fe8f255561e` | GPL-3.0-or-later app / MIT SolidLSP (not vendored; uv at pinned commit) | Edition 2 rerun, opencode 2.6.4 + Serena MCP (LSP mode) + local qwen4, 3 tasks × 1 run/arm, seed 42, 16-step budget |

## Placebo control (current results)

| Skill | Pass none | Pass placebo | Pass skill | Skill vs placebo | 95% CI (vs placebo) | Prompt tokens (skill/placebo/none) |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| headroom | 0/25 | 0/25 | 20/25 | +80.0% | [64.0%, 96.0%] | 1121 / 1121 / 0 |
| superpowers | 2/10 | 0/10 | 3/10 | +30.0% | [−30.0%, 50.0%] | 23786 / 23786 / 0 |
| rtk | 5/45 | 5/45 | 35/45 | +66.7% | [53.3%, 80.0%] | 0 / 0 / 0 (tool benchmark) |
| serena | 0/3 | 0/3 | 2/3 | +66.7% | [0.0%, 100.0%] | 0 / 0 / 0 (tool benchmark) |

Old edition 1 files: caveman 1/2 placebo 1/2 skill 1/2, graphify placebo 0/4
skill 4/4, ponytail placebo 2/2 skill 2/2, dcp placebo 1/3 skill 1/3. They used
an empty placebo folder and keep their old verdicts.

## Verdicts (current results)

### headroom (helper scripts, not model behavior; 5 tasks × 5 runs)

| Claim (quoted) | Measured | n (tasks) | Verdict |
| --- | --- | --- | --- |
| "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" | 84.6% fewer words (tokens out 357 vs 2318 per run); skill 20/25 vs matched placebo 0/25 | 25 (5) | **supported**, CI [55.3%, 100%] |
| "Compress a 1000-row JSON tool result to ~50 most informative rows" | 13 rows, all error rows kept, 93% fewer words; 5/5 vs placebo 0/5 | 5 (1) | **inconclusive** (n=5, 1 task) |
| "Keep errors / stack traces / summary; drop passing tests" | AssertionError still dropped; 0/5 vs placebo 0/5 | 5 (1) | **inconclusive** (n=5, 1 task, CI crosses zero) |
| "BM25-style relevance selection over grep/ripgrep output" | 8/8 relevant lines, 63% fewer words; 5/5 vs placebo 0/5 | 5 (1) | **inconclusive** (n=5, 1 task) |
| "AST-aware code compression (signatures kept, bodies cut)" | 9/9 signatures, bodies cut, 68% fewer words; 5/5 vs placebo 0/5 | 5 (1) | **inconclusive** (n=5, 1 task) |
| "Context manager: drops old tool output, keeps system and latest turn" | old tool output dropped, 92.7% fewer words; 5/5 vs placebo 0/5 | 5 (1) | **inconclusive** (n=5, 1 task) |
| "Model output (verbosity L2) — baseline −25–30%" | needs a live LLM; deterministic agent | - | untestable here |
| "Realistic savings on common agent workloads" (upstream numbers) | upstream datasets not published with the skill | - | untestable here |

Harness (skill vs none): 20/25 vs 0/25, diff +80.0% [64.0%, 96.0%], verdict "helped". Skill vs matched placebo: same +80.0% [64.0%, 96.0%].

### superpowers (opencode + local qwen4; 2 tasks × 5 runs; matched placebo)

Trigger rate: 0/10 skill runs loaded a superpowers skill. Run totals: skill
3/10, none 2/10, matched placebo 0/10; token totals 1,518,700 prompt + 26,936
output over 30 runs; 0 cost. Verdict "no clear pass-rate difference".

| Claim (quoted) | Measured | n (tasks) | Verdict |
| --- | --- | --- | --- |
| "The skills trigger automatically, you don't need to do anything special." | diff 0.2 (task 01 1/5 vs 0/5); skill loaded 0/10 | 5 (1) | **inconclusive** |
| "The agent checks for relevant skills before any task." | diff 0.2 (task 01); no skill load before edit | 5 (1) | **inconclusive** |
| "Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit." | diff 0.4 (task 02 2/5 vs matched placebo 0/5; vs none 2/5 diff 0) | 5 (1) | **inconclusive** (old 1/1 supported changed) |
| Autonomous hours / telemetry scope | need long sessions, subagents or a live capture | - | untestable here |

### rtk (tool benchmark; rtk-oss v1.4.0; 9 tasks × 5 runs)

Skill 35/45, matched placebo 5/45 (the raw opencode task passes in every arm),
none 5/45; skill vs placebo +66.7% [53.3%, 80.0%]. Run totals 135 runs, 225 s,
308,085 prompt + 100,574 output tokens; cost $0.

| Claim (quoted) | Measured | n (tasks) | Verdict |
| --- | --- | --- | --- |
| "up to 90% less command output" | task 07 5/5 vs placebo 0/5; max cut 96.6% (long.log) | 5 (1) | **inconclusive** (n=5, 1 task; old supported changed) |
| "Test runs, diffs, logs and builds are compressed before your agent reads them." | 0.667; npm test 90.7%, git log 79.0%, long.log 96.6%, git diff 3.0% | 15 (3) | **not supported**, CI [40%, 86.7%] |
| "every filter has to cut at least 20% to ship" | 0.667; 2 of 6 commands under 20% | 30 (6) | **not supported**, CI [50%, 83.3%] |
| "100+ commands, under 25 ms per command, no config" | task 08 5/5 this rerun; an earlier run measured 25.25 ms | 5 (1) | **inconclusive** (timing-sensitive) |
| "The hook rewrites shell commands." (opencode prompt tokens) | plugin used 13% more prompt tokens than none; CI crosses zero | 5 (1) | **inconclusive** (old +1.6% supported changed) |
| Honest note; token/cost API paths | caveat; need paid sessions and BUSL proxy | - | untestable here |

### serena (tool benchmark; LSP mode; 3 tasks × 1 run; 16-step budget)

Skill 2/3, placebo 0/3, none 0/3; skill vs placebo +66.7% [0%, 100%]. Trigger
rate 3/3 skill runs called a Serena tool. The rename skill run hit the step
budget (exit 1, error `step budget exceeded: more than 16 tool steps; run
stopped`). Tokens 481,396 prompt + 10,745 output over 9 runs; 327 s; cost $0.

| Claim (quoted) | Measured | n (tasks) | Verdict |
| --- | --- | --- | --- |
| "operating at the symbol level" (symbol lookup) | Serena tool called; answer named src/cart.py line 1 | 1 (1) | **inconclusive** (old supported changed) |
| "rename \| yes (only symbols)" | run error: step budget exceeded | 0 (1) | **untestable** (old not_supported changed) |
| "much more token-efficient than typical alternatives" | run error in scope (rename skill run) | 0 (3) | **untestable** (old −169.38% not_supported changed) |
| "support for over 40 programming languages" | 69 documented entries (weak count, no servers run) | 1 (1) | **inconclusive** (old supported changed) |
| JetBrains debugging, move, inline, propagate deletions | JetBrains backend only | - | untestable here |

### Old edition 1 verdicts (unchanged files)

- **caveman**: both voice claims not_supported as tested; 5 claims untestable.
- **graphify**: 4 claims supported on the local fixture (two builds byte-identical, no keys/0 LLM tokens, edge tags, local recall same as grep); published LOCOMO/ERPNext claims untestable.
- **ponytail**: both local claims not_supported as a skill lift (all three arms passed); published Opus numbers untestable.
- **dcp**: dedup, placeholders and error-input purge not_supported on opencode 2.6.4 (plugin **loaded** 3/3 skill runs, but did not prune); stored session unchanged supported (trivial); token savings untestable. DCP uses `loaded` / `summary.loads`, not triggered.

## Trigger rate, prompt leak, pre-registration, ledger

- Trigger rate: serena 3/3 skill runs (a Serena tool was called); superpowers 0/10 on the edition 2 rerun. Old files (caveman, headroom old, rtk old, graphify, ponytail, dcp, serena old) have no usable trigger rate: unknown, not zero. DCP's check is named **loaded** (the plugin loaded), not triggered.
- Prompt leak check: new runs store promptSha256, leakTerms, leaked terms and `summary.promptLeak`; old files have none.
- Pre-registration: new runs store the manifest SHA-256; verify fails if the manifest changes after the run.
- Ledger: `docs/CLAIMS.md` (45 claims) is generated from `results/*.json` by `scripts/claims-ledger.mjs`; a test and the gate fail on drift.

## Pricing and local runs (measured on this box, 2026-12-31)

All runs cost $0: local tools and a local model with no price set.

| Skill | Runs on your own machine | Needs a paid API | Cost of one benchmark run | Tokens or characters used | What the test cannot do without paying | Run it locally |
| --- | --- | --- | --- | --- | --- | --- |
| headroom | Yes. Node 22+, python3, GitHub on first run | No | $0; 0.2 min (8.4 s of runs) | 124,815 words out over 75 runs; 0 model tokens | Verbosity claim needs a live model; upstream ratios need unpublished datasets | `node dist/cli.js benchmark headroom` |
| caveman | Yes. Node 22+, Docker, local qwen4, `VLLM_API_KEY` | No for the two voice claims | $0; 0.1 min (7 s) | 2,762 prompt + 327 output with skill vs 250 + 840 without, over 6 runs | Paid Claude Code / Sonnet API claims; Blocks and trim-2 need the CLI proxy | `bash scripts/run-caveman-when-gpu-free.sh` |
| superpowers | Yes. Node 22+, `opencode` 2.6.4, local qwen4, `VLLM_API_KEY` | No ($0 local model) | $0; 8.7 min (522.8 s of runs) | 1,518,700 prompt + 26,936 output over 30 runs | Hours of autonomous work and telemetry need a logged-in agent / live capture | `VLLM_API_KEY=<key> node dist/cli.js benchmark superpowers` |
| rtk | Yes. Node 22+, GitHub to download rtk-oss v1.4.0 (SHA-256 checked); opencode for task 09 | No (Apache-2.0 rtk-oss binary only) | $0; 3.8 min (225.0 s of runs) | 308,085 prompt + 100,574 output over 135 runs; command bytes in meta.json | Token/cost accounting and rtk-proxy need paid sessions and BUSL daemon | `node dist/cli.js benchmark rtk` |
| graphify | Yes. Node 22+, python3 + `pip install graphifyy==0.9.139` | No | $0; 0.1 min (4.5 s of runs) | Graph build 7,270 bytes over 4 tasks; 0 LLM tokens | Published LOCOMO/ERPNext need datasets and a paid Kimi K2.6 judge | `node dist/cli.js benchmark graphify` |
| ponytail | Yes. Node 22+, opencode 2.6.4, local qwen4, `VLLM_API_KEY` | No ($0 local model) | $0; 1.3 min (76.9 s of runs) | 62,209 prompt + 2,430 output with skill vs 62,247 + 1,924 placebo over 6 runs | Published Opus numbers need paid Claude Code | `VLLM_API_KEY=<key> node dist/cli.js benchmark ponytail` |
| dcp | Yes. Node 22+, opencode 2.6.4, local qwen4, `VLLM_API_KEY`; npm for pinned package | No | $0; 2.4 min (143.9 s of runs) | Skill 116,409 prompt + 1,724 output vs none 52,468 + 493, placebo 87,164 + 1,508 | Compress tool and long-session savings need 50k–100k token contexts | `VLLM_API_KEY=<key> node dist/cli.js benchmark dcp` |
| serena | Yes. Node 22+, uv, pinned `serena-agent` (GPL, not vendored), opencode, local qwen4, python3 + pytest | No | $0; 5.5 min (327.4 s of runs) | 481,396 prompt + 10,745 output over 9 runs | JetBrains features need the paid JetBrains plugin and IDE | `VLLM_API_KEY=<key> node dist/cli.js benchmark serena` |

A full rerun at edition 2 defaults (all 8 benchmarks, 450 runs, 195 model runs) is estimated at about 0.9 hours and 7.7 million tokens (7.3M prompt + 0.43M output) on free local qwen4, $0; see docs/LIMITS.md.

## What is still needed

1. **More task variants per claim.** Edition 2 needs at least 3 tasks per claim. Add 2+ variants for headroom's five transforms, superpowers' three claims and rtk's max-cut/latency claims so they can get a verdict again.
2. **More runs for tool skills.** serena has 1 run per arm; dcp, graphify and ponytail are still edition 1 with 1 run per arm and an empty placebo folder.
3. **Fix DCP or use a version without the bug.** Plugin loads but never prunes on opencode 2.6.4; open upstream PR #709.
4. **Paid/proxy-only caveman claims** (Blocks, trim-2, session cost, "Answer concisely." baseline): test on a machine with the CLI and a paid API, or mark them out of scope.
5. **A stronger superpowers sample** with another model or agent; the local model never loaded a skill (0/10).

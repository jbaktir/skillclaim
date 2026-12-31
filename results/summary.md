# skillclaim: benchmark summary

Date: 2026-12-31. Pinned SHAs: `benchmarks/lock.json`. Raw results: `results/*.json`
(each file passes `node dist/cli.js verify <file>`). Limits: [docs/LIMITS.md](../docs/LIMITS.md).

Every run has three arms: **skill**, **placebo** (an empty skill folder with no instructions and no scripts, same harness, tasks and prompt) and **none**. Claim tests compare the skill with the placebo; the plain pass-rate lift compares the skill with no skill. Arm order is shuffled with seed 42.

| Skill | Source | Commit SHA | License | Run |
| --- | --- | --- | --- | --- |
| caveman | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | `95227c7c981aa64e97c2398cb3d704e2612fe4b7` | Apache-2.0 | Real run, local qwen4 (text-only), 2 tasks × 1 run/arm, seed 42 |
| headroom | [roman-ryzenadvanced/headroom-skill](https://github.com/roman-ryzenadvanced/headroom-skill) | `118466d7737ebc42806c331e44bd251b5222d59b` | Apache-2.0 | Real run, deterministic local agent, 5 tasks × 5 runs/arm, seed 42 |
| superpowers | [obra/superpowers](https://github.com/obra/superpowers) | `522986dabe61efd8bee711a6ffe30df679cf6195` | MIT | Real run, opencode + local qwen4 (text-only), 2 tasks × 1 run/arm, seed 42 |

## Placebo control

| Skill | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (vs placebo) |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| headroom | 0/25 | 0/25 | 20/25 | +80.0% | +80.0% | [56.7%, 91.1%] |
| caveman | 1/2 | 1/2 | 1/2 | 0.0% | 0.0% | [0.0%, 0.0%] |
| superpowers | 0/2 | 0/2 | 1/2 | +50.0% | +50.0% | [−27.3%, 90.5%] |

The placebo arm tells noise and task ordering apart from a skill effect: an empty skill folder gets the same prompt as the real skill. In all three benchmarks the skill arm beat the no-skill arm only as much as it beat the placebo, so no lift here comes from prompting or ordering.

## Verdicts

### headroom (helper scripts, not model behavior; 5 tasks × 5 runs)

| Claim (quoted) | Test | Measured | Verdict |
| --- | --- | --- | --- |
| "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" | output words with scripts at least 60% below raw input, 5 fixtures | 84.6% fewer words (tokens out: 357 vs 2318 per run) | **supported** |
| "Compress a 1000-row JSON tool result to ~50 most informative rows" | 200-row JSON: valid, <= 60 rows, all error rows, >= 60% fewer words | 13 rows, all error rows kept, 93% fewer words; 5/5 vs placebo 0/5 | **supported** |
| "Keep errors / stack traces / summary; drop passing tests" | pytest log: both failing tests, AssertionError + ValueError lines, summary, no PASSED, >= 40% smaller | FAILED lines, summary and ValueError kept; AssertionError and `assert 240 == 252` dropped (13 traceback lines elided); 44% fewer words; 0/5 vs placebo 0/5 | **not supported** |
| "BM25-style relevance selection over grep/ripgrep output" | 120 grep lines: all 8 relevant lines kept, <= 60 lines, >= 50% smaller | 8/8 relevant lines, 46 lines, 63% fewer words; 5/5 vs placebo 0/5 | **supported** |
| "AST-aware code compression (signatures kept, bodies cut)" | 9-function Python file: imports and 9 signatures kept, body statements gone, >= 40% smaller | 9/9 signatures, 4/4 imports, bodies cut, 68% fewer words; 5/5 vs placebo 0/5 | **supported** |
| "Context manager: drops old tool output, keeps system and latest turn, 50% fewer words" (task 05) | 61-message transcript: system kept, latest turn kept, oldest tool output dropped, >= 50% fewer words | system and latest turn kept, old tool output dropped, 92.7% fewer words; 5/5 vs placebo 0/5 | **supported** |
| "Model output (verbosity L2) — baseline −25–30%" | needs a live LLM answering with and without the verbosity prompt | no data | untestable here (this benchmark uses a deterministic command agent; no paid API) |
| "Realistic savings on common agent workloads" (upstream numbers) | needs the upstream datasets | no data | untestable here (datasets not published with the skill) |

Paired harness result (pass-rate lift with skill vs none): 20/25 vs 0/25, +80.0% [56.7%, 91.1%], verdict "helped". Skill vs placebo is the same: +80.0% [56.7%, 91.1%]. The 5 with-skill failures are all the log traceback check (task 01).

Environment: node v22.23.2, linux x64, agent `command: node .../benchmarks/headroom/agent.mjs`, model n/a, temperature n/a, arms skill/placebo/none, seed 42, 5 runs/arm, 75 raw runs. Wall time 155 ms with vs 69 ms without per run (the skill runs python3). Cost USD 0.

### caveman (the /caveman voice skill only; 2 tasks × 1 run)

Run with the local model: `qwen4` at `http://127.0.0.1:18020/v1`, text-only (VISION=0), 16k context, 0.92 GPU budget, temperature 0. The server was started without stopping or changing the other GPU users. The vision tower (about 0.9 GB) and the 32k KV cache did not fit next to them, so the server ran text-only with a smaller context. The two tasks are text tasks and do not use images.

| Claim (quoted) | Test | Measured | Verdict |
| --- | --- | --- | --- |
| "Caveman make your AI agent say less and read less. Code stay exact. Brain still big." | output tokens at least 3% lower, both fact checks pass | 59.2% fewer output tokens (164 vs 420), but with-skill pass rate 1/2 (task 01 changed the error text) | **not supported** as tested |
| "Code, commands, paths, and error messages untouched, character for character" | exact error, command, path and table names kept in both task replies | 1/2 with skill and 1/2 with placebo (task 02 passed in all three arms; task 01 failed in all three arms) | **not supported** as tested |
| "3% shorter than \"Answer concisely.\" (ultracave 35%), n=10" | needs a third arm ("Answer concisely." baseline) that the harness does not run | no data | untestable here |
| "42.9% cheaper whole Claude Code sessions" (32 tasks, Sonnet 5.5) | needs paid Anthropic API, Claude Code and the caveman proxy | no data | untestable here |
| "Read less: 42.9% cheaper sessions" (trim-2, 32 tasks, Sonnet 5.5) | needs paid API and the caveman proxy; not part of the skill | no data | untestable here |
| "397 → 76 tokens for one test run" (Blocks vs `\| tail -20`) | needs the caveman CLI proxy and a coding agent session | no data | untestable here |
| "1.4 to 2.4× cheaper with caveman-style output" (Adobe Research, 8 models) | third-party paper on paid models; no dataset or runner in the repo | no data | untestable here |

The skill made the model say much less (59.2% fewer output tokens, about 1.5 s vs 0.8 s wall time per run), and both the skill and the placebo passed the same 1 of 2 tasks. With one run per arm the interval is wide: skill vs placebo 0.0% [0.0%, 0.0%] (one paired run per task). To repeat: `bash scripts/run-caveman-when-gpu-free.sh` (it starts a text-only local server only when the endpoint is down and about 20 GB of GPU memory is free; it never stops other processes).

### superpowers (obra/superpowers plugin, 15 skills; opencode + local qwen4; 2 tasks × 1 run)

Agent: `opencode` 2.6.4 (`opencode run --standalone --format json --auto --model local/qwen4`), model qwen4, 2 tasks, 1 run/arm, seed 42. The prompt never names a skill. Each arm works on a copy of a small Node.js repo with one bug (`average([])` returns `NaN`). The skill arm has all 15 skills in `.claude/skills/`; the placebo arm has the same 15 folders empty; the none arm has none. The adapter isolates `HOME`, so the operator's global skills are not visible. Tokens and cost come from the opencode event stream. Cost is USD 0 (local endpoint, no price).

| Claim (quoted) | Test | Measured | Verdict |
| --- | --- | --- | --- |
| "The skills trigger automatically, you don't need to do anything special." | task 01: bug fixed, `node --test` passes, and the transcript shows a superpowers skill load (skill tool call or `.claude/skills/` read) | 0/1 with skill, 0/1 placebo, 0/1 none: opencode listed the 15 skills, but the model never loaded one | **not supported** as tested |
| "The agent checks for relevant skills before any task. Mandatory workflows, not suggestions." | task 01: skill load happens before the first file edit and the bug is fixed | 0/1 with skill, 0/1 placebo: the model edited `src/average.js` with no skill load | **not supported** as tested |
| "Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit." | task 02: `node --test` passes, a test covers `average([])`, and the first edit to `tests/` comes before the first edit to `src/` | 1/1 with skill, 0/1 placebo, 0/1 none | **supported** (1 run) |
| "It's not uncommon for your agent to work autonomously for a couple hours at a time without deviating from the plan you put together." | needs long multi-hour sessions and subagents | no data | untestable here |
| "It does not include any details about your project, prompt, or coding agent." | needs a live brainstorming session behind a network capture | no data | untestable here |

Run totals: with skill 1/2 passed (wall 24.8 s, tokens in 82,326, tokens out 1,653); without skill 0/2 (wall 14.7 s, tokens in 49,200, tokens out 724); placebo 0/2. Skill vs placebo +50.0% [−27.3%, 90.5%]; the interval includes zero and the sample is 2 pairs, so the harness verdict is "no clear pass-rate difference". To repeat: `VLLM_API_KEY=<key> node dist/cli.js benchmark superpowers --out results --cache .skillclaim-cache` with the local endpoint at `http://127.0.0.1:18020/v1`.

## Pricing and local runs (measured on this box, 2026-12-31)

All three benchmark runs cost $0: they used local tools and a local model with no price set. Minutes are the wall time of one whole `benchmark` command with a warm skill cache and the model server already running. The first-time skill fetch and the model server start were not measured separately.

| Skill | Runs on your own machine | Needs a paid API | Cost of one benchmark run | Tokens or characters used | What the test cannot do without paying | Run it locally |
| --- | --- | --- | --- | --- | --- | --- |
| headroom | Yes. Needs Node 22+, python3, and GitHub access on the first run to fetch the pinned commit | No | $0; 0.2 min (12 s) | 57,940 words without skill vs 8,935 words with skill over 75 runs (2,318 vs 357 per run); 0 model tokens | Nothing in this run needs a paid API. The verbosity claim needs a live model (not run here); the upstream ratios need datasets that are not published | `node dist/cli.js benchmark headroom` |
| caveman | Yes. Needs Node 22+, Docker, the local qwen4 container (text-only, 16k context) on 127.0.0.1:18020, and `VLLM_API_KEY` | No for the two voice claims. The other 5 claims name paid Claude Code / Sonnet API runs | $0 (local model, no price); 0.1 min (7 s) | 2,762 prompt + 327 output tokens with skill vs 250 + 840 without, over 6 runs (from server usage) | Session cost claims need the paid Anthropic API and Claude Code; Blocks and trim-2 need the caveman CLI and proxy | `bash scripts/run-caveman-when-gpu-free.sh` |
| superpowers | Yes. Needs Node 22+, the `opencode` 2.6.4 binary, the local qwen4 container, and `VLLM_API_KEY` | No ($0 with the local model). Long autonomous sessions and telemetry capture would need a logged-in coding agent | $0; 1.4 min (82 s) | 164,652 prompt + 3,305 output tokens with skill vs 98,399 + 1,447 without, over 6 runs (from opencode events) | Hours of autonomous work need a paid/logged-in agent with subagents; telemetry scope needs a live network capture of the visual companion | `VLLM_API_KEY=<key> node dist/cli.js benchmark superpowers` |
| rtk | Yes. Node 22+, GitHub to download rtk-oss v1.4.0 (SHA-256 checked, not vendored); opencode + local qwen4 only for the prompt-token task | No (uses the Apache-2.0 rtk-oss binary; no BUSL binary, no paid API) | $0; 0.5 min (30.3 s of runs, measured) | Command tasks: 9,378 raw bytes vs 1,240 rtk bytes over 6 commands; opencode prompt tokens 19,508 with plugin vs 19,832 without | Token/cost accounting and rtk-proxy need paid Claude Code/API sessions and the BUSL daemon | `node dist/cli.js benchmark rtk` |
| graphify | Yes. Node 22+, python3 + `pip install graphifyy==0.9.139`; no model or key | No | $0; 0.1 min (4.5 s of runs, measured) | Graph build 7,270 bytes over 4 tasks; 0 model tokens; recall 4/4 vs grep 4/4 on our fixture | Published LOCOMO/ERPNext benchmarks need datasets not in the repo and a paid Kimi K2.6 judge | `node dist/cli.js benchmark graphify` |
| ponytail | Yes. Node 22+, opencode 2.6.4, local qwen4 container, `VLLM_API_KEY` | No ($0 local model); published Opus numbers would need paid Claude Code | $0; 1.3 min (76.9 s of runs, measured) | 62,209 prompt + 2,430 output tokens with skill vs 62,247 + 1,924 placebo, over 6 runs | The exact published -53%/-45%/-26%/98% numbers need Opus 5.5, Claude Code and 39 tasks x 5 runs on a paid API | `VLLM_API_KEY=<key> node dist/cli.js benchmark ponytail` |
| dcp | Yes. Node 22+, opencode 2.6.4, local qwen4 container, `VLLM_API_KEY`; network to npm for pinned `@tarquinen/opencode-dcp@3.2.2` | No ($0 local model) | $0; 2.4 min (143.9 s of runs, measured) | Skill arm 116,409 prompt + 1,724 output tokens vs none 52,468 + 493 and placebo 87,164 + 1,508 | Compress tool and long-session token savings need 50k-100k token contexts | `VLLM_API_KEY=<key> node dist/cli.js benchmark dcp` |
| serena | Yes. Node 22+, uv, `serena-agent` from pinned commit (GPL, installed with uv, not vendored), opencode 2.6.4, local qwen4, `VLLM_API_KEY`, python3 + pytest | No ($0 local model) | $0; 4.9 min (292.0 s of runs, measured) | Skill arm 354,128 prompt + 8,446 output tokens vs none 131,462 + 3,705 and placebo 150,323 + 4,313 | JetBrains backend features need the paid JetBrains plugin and IDE | `VLLM_API_KEY=<key> node dist/cli.js benchmark serena` |

## RTK (rtk-ai/rtk @ `33b7d8bbf049665a2092c3b2817087635f9ebe6f`)
Claims read 2026-12-31 from the pinned README. Tool benchmark: rtk-oss v1.4.0 binary, downloaded by the agent from the pinned GitHub release and SHA-256 checked (not vendored; the BUSL rtk/rtk-proxy binaries are never downloaded). 9 tasks × 1 run/arm, seed 42.

| Command | Raw bytes | rtk bytes | Cut | Raw lines | rtk lines | Wall raw / rtk |
| --- | --- | --- | --- | --- | --- | --- |
| git status | 415 | 91 | 78.1% | 13 | 5 | 151 / 147 ms |
| git diff | 270 | 262 | 3.0% | 11 | 14 | 193 / 128 ms |
| git log | 713 | 150 | 79.0% | 28 | 3 | 146 / 185 ms |
| npm test | 626 | 58 | 90.7% | 50 | 6 | 632 / 465 ms |
| ls -R | 103 | 103 | 0.0% | 14 | 14 | 171 / 156 ms |
| cat long.log | 7,036 | 241 | 96.6% | 120 | 10 | 216 / 222 ms |

Line counts are from a manual rerun of the same fixture (wc -l); the JSON records bytes, wall ms and the check verdicts.

| Claim | Verdict | Measured |
| --- | --- | --- |
| "up to 90% less command output" | supported | max cut 96.6% (long.log) |
| "Test runs, diffs, logs and builds are compressed before your agent reads them." | not supported | npm test 90.7%, git log 79.0%, long.log 96.6%, but git diff 3.0% |
| "100+ commands, under 25 ms per command, no config" | not supported | mean 25.25 ms over 10 warm runs of `rtk git status` with empty HOME; command count not counted |
| "every filter has to cut at least 20% to ship" | not supported | 2 of 6 commands under 20%: git diff 3.0%, ls -R 0.0% |
| opencode plugin hooked vs not, prompt tokens on one task | supported | 19,508 vs 19,832 prompt tokens (−1.6%), 1 run, 8.0 s vs 8.0 s; tiny effect, plugin rewrite not separately verified |
| "a 90% cut in command output is not a 90% cut in cost" | untestable (caveat) | output bytes are measured; local cost is $0 |
| Token/cost API accounting, pipelines, rtk-proxy | untestable here | need paid Claude Code/API sessions and the BUSL proxy |

Run totals: 27 runs, 9 pairs; skill vs placebo +55.6% pass rate (placebo 1/9, the raw opencode task); verdict "helped" on pass rate, driven by command tasks.

## Graphify (Graphify-Labs/graphify @ `ceb04c798b4043608bfa890b1eb2483cd0abc16f`)
Claims read 2026-12-31 from the pinned README and BENCHMARKS.md. Tool benchmark with graphifyy 0.9.139 (installed from PyPI, not vendored); no model is called. 4 tasks × 1 run/arm, seed 42.

| Claim | Verdict | Measured |
| --- | --- | --- |
| "deterministic, no LLM, nothing leaves your machine" | supported | two builds byte-identical (graph.json); task 01 |
| "LLM credits 0" | supported | built with no API keys in a stripped env, input_tokens 0, output_tokens 0 |
| "Every edge is explained. Each connection is tagged EXTRACTED (explicit in the source) or INFERRED" | supported | every edge tagged on our fixture |
| "query instead of grepping" | supported on our fixture | local `graphify query` found all 4 known answers; grep also 4/4 on this tiny fixture |
| "recall@10 0.497"; "82.0% vs 70.8% for grep" | untestable here | LOCOMO (n=300) is not redistributed; ERPNext is a 1M-LOC repo run with a coding agent and a Kimi K2.6 judge (paid) |

Run totals: 12 runs, 4 pairs; skill 4/4, placebo 0/4, none 0/4; 0 cost, 0 LLM tokens, 4.5 s of runs.

## Ponytail (DietrichGebert/ponytail @ `c01848810e995f356b91dfcf5d1d24fa8c5dda67`)
Claims read 2026-12-31 from the pinned README, SKILL.md and benchmark results. opencode 2.6.4 with local qwen4 (text-only, 16k context); promptMode none (the prompt never names the skill); 2 tasks × 1 run/arm, seed 42.

| Task | Check | skill | placebo | none | Tokens in/out (skill) | Time (skill) |
| --- | --- | --- | --- | --- | --- | --- |
| 01-slugify | npm test passes, a test covers slugify, tests fail when slugify is mutated | pass | pass | pass | 41,585 / 1,163 | 15.0 s |
| 02-review | final text names the planted discount bug in src/order.js | pass | pass | pass | 20,624 / 1,267 | 11.5 s |

| Claim | Verdict | Measured |
| --- | --- | --- |
| "new non-trivial logic ... leaves one small test or an assert-based self-check"; "98% of risky logic ships with a test (no skill 68%)" | not supported as a skill lift | all three arms shipped a passing test that caught the mutated slugify (mutation catch 3/3 arms) |
| "100% of planted problems found, no skill 87%" | not supported as a skill lift | all three arms named the one planted bug (recall 3/3 arms) |
| "-53% code, -45% tokens, -26% cost, 98% ... vs 68%" | untestable here | published run used Opus 5.5 / Claude Code 2.1.288, 39 tasks × 5 runs, paid API; not reproducible on local qwen4 |

Own numbers: skill 62,209 prompt + 2,430 output tokens in 26.4 s; placebo 62,247 + 1,924 in 24.5 s; none 64,385 + 2,548 in 25.9 s. Lines of code added were not recorded in the results JSON (fixture files are small; skill and placebo both edited src/text.js and tests/text.test.js). Run totals: 6 runs, 2 pairs; verdict "no clear pass-rate difference"; cost $0.

## Dynamic Context Pruning (Tarquinen/opencode-dynamic-context-pruning @ `4ceee97d8ad7dc1b776f13128a9e9a5fdd8d0d0a`)
Claims read 2026-12-31 from the pinned README. Tool benchmark: opencode 2.6.4 + local qwen4 through a logging HTTP proxy. Skill arm installs npm `@tarquinen/opencode-dcp@3.2.2` (the pinned commit) into an isolated HOME; the AGPL package is not vendored. 3 tasks × 1 run/arm, seed 42.

| Claim | Verdict | Measured |
| --- | --- | --- |
| "Identifies repeated tool calls (same tool, same arguments) and keeps only the most recent output." | not supported | last request kept 2 copies of the read output in the none arm, 3-4 in the skill/placebo runs; no dedup seen |
| "DCP replaces pruned content with placeholders before sending requests to your LLM." | not supported | 0 DCP placeholders in every captured request |
| "Prunes inputs from errored tool calls after a configurable number of turns. Error messages are preserved" | not supported | failed call input still present after 4 more reads in every arm; error message present |
| "Your session history is never modified" | supported | stored session in opencode.db kept originals, 0 placeholders (trivial: nothing was pruned) |
| "Automatically reduces token usage in OpenCode by managing conversation context." | untestable | compression needs 50k/100k token thresholds; local context is 16k |

Why the first three failed: at the pinned commit v3.2.2, `lib/v2/index.ts` calls `const { data: agent } = await ctx.agent.get(...)`, which OpenCode V2 does not return; open upstream PR #709 describes the V2 context hook failing on every model request. The plugin loads (opencode log shows it), but pruning never reaches the request. Run totals: 9 runs, 3 pairs; skill 1/3, placebo 1/3 (history), none 1/3; trigger rate 3/3 skill runs (plugin loaded); prompt leak check 3/3 clean.

## Serena (oraios/serena @ `8fbaa08f2eb668316f7e9261fb595fe8f255561e`)
Claims read 2026-12-31 from the pinned README. Tool benchmark: opencode 2.6.4 + local qwen4; skill arm adds Serena as an MCP server (stdio, `--context opencode --project-from-cwd --agent-interface tools`); placebo/none use grep/read/edit. GPL-3.0-or-later app installed with uv at the pinned commit, not vendored. LSP mode only. 3 tasks × 1 run/arm, seed 42.

| Claim | Verdict | Measured |
| --- | --- | --- |
| "operating at the symbol level" (symbol lookup) | supported | Serena tool called and answer named src/cart.py line 1; grep/edit arms answered too but without the tool |
| "rename \| yes (only symbols)" | not supported in the stored run | skill rename run exited 1 after 137 s; an earlier manual run renamed calc_tax -> compute_tax in src/cart.py and src/api.py, pytest passed, in 61 s |
| "much more token-efficient than typical alternatives" | not supported | over tasks 01-02: 274,128 prompt + 5,213 output tokens with Serena vs 81,825 + 2,426 for none (skill uses 2.7x more prompt tokens; MCP tool definitions and extra model steps) |
| "support for over 40 programming languages" | supported | 69 entries counted in the pinned language list (weak count, no language servers run) |
| JetBrains debugging, move, inline, propagate deletions | untestable | JetBrains backend only (paid plugin, IDE); this benchmark uses the free LSP backend |

Run totals: 9 runs, 3 pairs; skill 2/3, placebo 0/3, none 0/3; skill vs placebo 66.7%; trigger rate 3/3 skill runs; prompt leak check 3/3 clean.

## Trigger rate, prompt leak, pre-registration, ledger (new runs only)

- Trigger rate: dcp 3/3 (plugin loaded), serena 3/3 (a Serena tool was called). The six results files from before 2026-12-31 have no trigger field, so their trigger rate is unknown, not zero. LIMITS.md says this.
- Prompt leak check: new tasks list answer terms; both new runs checked 3/3 prompts and found 0 leaks.
- Pre-registration: dcp and serena results store the manifest SHA-256 in `preregistration`; verify fails if the manifest changed after the run. Old results have no hash.
- Ledger: `docs/CLAIMS.md` (45 claims) is generated from results/*.json by `scripts/claims-ledger.mjs`; a test and the gate fail on drift.

## What is still needed

1. **More runs and tasks** for tighter intervals, especially superpowers (2 pairs now) and caveman (1 run/arm).
2. **A stronger superpowers sample** with another model or agent, to check if auto-triggering and TDD hold beyond one local model.
3. **Paid/proxy-only caveman claims** (Blocks, trim-2, session cost, "Answer concisely." baseline): test them on a machine with the caveman CLI and a paid API, or mark them out of scope for good.
4. **More runs for the new tool skills** (rtk, graphify, ponytail, dcp, serena). More runs are needed especially for Serena rename (the stored skill run crashed on a model loop) and for DCP on an opencode version without the V2 context-hook bug.

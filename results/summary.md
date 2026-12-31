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

## What is still needed

1. **More runs and tasks** for tighter intervals, especially superpowers (2 pairs now) and caveman (1 run/arm).
2. **A stronger superpowers sample** with another model or agent, to check if auto-triggering and TDD hold beyond one local model.
3. **Paid/proxy-only caveman claims** (Blocks, trim-2, session cost, "Answer concisely." baseline): test them on a machine with the caveman CLI and a paid API, or mark them out of scope for good.
4. **Add more skills**, one folder each, with the same claim-quote-test discipline and a placebo arm.

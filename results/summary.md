# skillclaim: benchmark summary

Date: 2026-12-31. Pinned SHAs: `benchmarks/lock.json`. Raw results: `results/*.json`
(each file passes `node dist/cli.js verify <file>`). Limits: [docs/LIMITS.md](../docs/LIMITS.md).

| Skill | Source | Commit SHA | License | Run |
| --- | --- | --- | --- | --- |
| caveman | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | `95227c7c981aa64e97c2398cb3d704e2612fe4b7` | Apache-2.0 | Attempted, local model down: 0 of 4 agent calls completed |
| headroom | [roman-ryzenadvanced/headroom-skill](https://github.com/roman-ryzenadvanced/headroom-skill) | `118466d7737ebc42806c331e44bd251b5222d59b` | Apache-2.0 | Real run, deterministic local agent, 4 tasks x 3 runs/arm, seed 42 |
| superpowers | [obra/superpowers](https://github.com/obra/superpowers) | `522986dabe61efd8bee711a6ffe30df679cf6195` | MIT | Not run: every claim needs a logged-in tool-using agent |

## Verdicts

### headroom (remember the helper scripts, not the model skill behavior)

| Claim (quoted) | Test | Measured | Verdict |
| --- | --- | --- | --- |
| "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" | output words with scripts at least 60% below raw input, 4 fixtures | 78.6% fewer words (tokens out: 358 vs 1672 per run) | **supported** |
| "Compress a 1000-row JSON tool result to ~50 most informative rows" | 200-row JSON: valid, <= 60 rows, all 4 error rows, >= 60% fewer words | 13 rows, 4/4 error rows, 93% fewer words | **supported** |
| "Keep errors / stack traces / summary; drop passing tests" | pytest log: both failing tests, AssertionError + ValueError lines, summary, no PASSED, >= 40% smaller | FAILED lines, summary and ValueError kept; AssertionError and `assert 240 == 252` dropped (13 traceback lines elided); 44% fewer words | **not supported** |
| "BM25-style relevance selection over grep/ripgrep output" | 120 grep lines: all 8 relevant lines kept, <= 60 lines, >= 50% smaller | 8/8 relevant lines, 46 lines, 63% fewer words | **supported** |
| "AST-aware code compression (signatures kept, bodies cut)" | 9-function Python file: imports and 9 signatures kept, body statements gone, >= 40% smaller | 9/9 signatures, 4/4 imports, bodies cut, 68% fewer words | **supported** |
| "Model output (verbosity L2) | baseline | −25–30% | ~28%" | needs a live LLM | no data | untestable here (local model down; no paid API) |
| "Realistic savings on common agent workloads" (upstream numbers) | needs the upstream datasets | no data | untestable here (datasets not published with the skill) |

Paired harness result (pass-rate lift with skill vs without): 9/12 vs 0/12, +75.0% [37.8%, 91.1%], verdict "helped". The 3 with-skill failures are all the log traceback check.

Environment: node v22.23.2, linux x64, agent `command: node .../benchmarks/headroom/agent.mjs`, model n/a, temperature n/a, seed 42, 3 runs/arm, 24 raw runs. Wall time 81 ms with vs 32 ms without per run (the skill runs python3). Cost USD 0.

### caveman (the /caveman voice skill only)

Attempted with the local model (`qwen4` at `http://127.0.0.1:18020/v1`, 2 tasks, 1 run/arm, temperature 0). All 4 agent calls failed with `fetch failed`: the qwen4 container exits with a CUDA out-of-memory error on this box. The raw record is in `results/caveman-openai.json`. No caveman claim has a yes/no verdict from a real model run.

| Claim (quoted) | Testability | Verdict |
| --- | --- | --- |
| "Caveman make your AI agent say less and read less. Code stay exact. Brain still big." | testable with the local model: output tokens at least 3% lower, both fact checks pass | untestable now (local model down) |
| "Code, commands, paths, and error messages untouched, character for character" | testable with the local model: exact error, command, path and table names kept in both task replies | untestable now (local model down) |
| "3% shorter than \"Answer concisely.\" (ultracave 35%), n=10" | needs a third arm ("Answer concisely." baseline) that the paired harness does not have | untestable here |
| "42.9% cheaper whole Claude Code sessions" (32 tasks, Sonnet 5.5) | needs paid Anthropic API, Claude Code and the caveman proxy | untestable here |
| "Read less: 42.9% cheaper sessions" (trim-2, 32 tasks, Sonnet 5.5) | needs paid API and the caveman proxy; not part of the skill | untestable here |
| "397 → 76 tokens for one test run" (Blocks vs `| tail -20`) | needs the caveman CLI proxy and a coding agent session | untestable here |
| "1.4 to 2.4× cheaper with caveman-style output" (Adobe Research, 8 models) | third-party paper on paid models; no dataset or runner in the repo | untestable here |

### superpowers (obra/superpowers plugin, 15 skills)

No runs. Every concrete claim needs a logged-in tool-using coding agent with plugin/hook support, and none is available on this box (no agent CLI logged in; local model endpoint down; the openai adapter is single-turn with no tools). Test designs are in `benchmarks/superpowers/manifest.json`.

| Claim (quoted) | Why untestable here |
| --- | --- |
| "The skills trigger automatically, you don't need to do anything special." | needs a coding agent that runs SessionStart hooks and the Skill tool |
| "The agent checks for relevant skills before any task. Mandatory workflows, not suggestions." | needs a multi-turn tool-using agent with the plugin installed |
| "Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit. Deletes code written before tests." | needs an agent that edits files, runs tests and commits |
| "It's not uncommon for your agent to work autonomously for a couple hours at a time without deviating from the plan you put together." | needs hours-long sessions on a real coding agent with subagents |
| "It does not include any details about your project, prompt, or coding agent." | needs a live brainstorming session behind a network capture |

## What is still needed

1. **Bring the local model back up** (or point `benchmarks/caveman/manifest.json` at a working OpenAI-compatible endpoint with `VLLM_API_KEY` if needed), then run `node dist/cli.js benchmark caveman` and `verify` it. That gives the two caveman voice claims a real verdict.
2. **Add a tool-using agent adapter** (Claude Code with a logged-in account, or a local model with a file-edit loop) to test TDD enforcement, auto-triggering, subagents and long sessions for superpowers.
3. **Rerun on more tasks and runs** for tighter intervals. The current tests are small on purpose and the intervals show it.
4. **Test the proxy-only caveman claims** (Blocks, trim-2, session cost) on a machine with the caveman CLI and a paid API, or mark them as out of scope for good.
5. **Add more skills**, one folder each, with the same claim-quote-test discipline.

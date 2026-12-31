# skillclaim result: headroom (command)

Source: https://github.com/roman-ryzenadvanced/headroom-skill @ `118466d7737ebc42806c331e44bd251b5222d59b` (Apache-2.0)

## Environment

- Date: 2026-12-31T19:13:47.341Z
- Skill: headroom, SKILL.md sha256 `b202b09e29056967a04a3cd74bfd05218dcb867d84c8bd5db8946eb51b2cfdbc`, commit `118466d7737ebc42806c331e44bd251b5222d59b`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/headroom/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 3 run(s) per arm per task, seed 42, 4 task(s), 12 pairs
- Reproduce: `node dist/cli.js benchmark headroom`

## Pass rate

| Task | Pairs | Pass without | Pass with | Diff | 95% CI |
| --- | ---: | ---: | ---: | ---: | --- |
| 01-log-compress | 3 | 0/3 | 0/3 | 0.0% | [-56.1%, 56.1%] |
| 02-search-compress | 3 | 0/3 | 3/3 | +100.0% | [20.6%, 100.0%] |
| 03-json-compress | 3 | 0/3 | 3/3 | +100.0% | [20.6%, 100.0%] |
| 04-code-compress | 3 | 0/3 | 3/3 | +100.0% | [20.6%, 100.0%] |
| ALL | 12 | 0/12 | 9/12 | +75.0% | [37.8%, 91.1%] |

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 32 | 83 | +51 |
| Tokens in | 0 | 0 | 0 |
| Tokens out | 1672 | 358 | -1314 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-log-compress | 1 | with | fail | 77 | 0 | 615 | 0.0000 |
| 01-log-compress | 1 | without | fail | 44 | 0 | 1096 | 0.0000 |
| 01-log-compress | 2 | without | fail | 29 | 0 | 1096 | 0.0000 |
| 01-log-compress | 2 | with | fail | 104 | 0 | 615 | 0.0000 |
| 01-log-compress | 3 | with | fail | 82 | 0 | 615 | 0.0000 |
| 01-log-compress | 3 | without | fail | 29 | 0 | 1096 | 0.0000 |
| 02-search-compress | 1 | with | pass | 84 | 0 | 310 | 0.0000 |
| 02-search-compress | 1 | without | fail | 31 | 0 | 844 | 0.0000 |
| 02-search-compress | 2 | without | fail | 28 | 0 | 844 | 0.0000 |
| 02-search-compress | 2 | with | pass | 79 | 0 | 310 | 0.0000 |
| 02-search-compress | 3 | with | pass | 77 | 0 | 310 | 0.0000 |
| 02-search-compress | 3 | without | fail | 34 | 0 | 844 | 0.0000 |
| 03-json-compress | 1 | without | fail | 30 | 0 | 4010 | 0.0000 |
| 03-json-compress | 1 | with | pass | 85 | 0 | 270 | 0.0000 |
| 03-json-compress | 2 | with | pass | 83 | 0 | 270 | 0.0000 |
| 03-json-compress | 2 | without | fail | 32 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | with | pass | 85 | 0 | 270 | 0.0000 |
| 03-json-compress | 3 | without | fail | 33 | 0 | 4010 | 0.0000 |
| 04-code-compress | 1 | without | fail | 28 | 0 | 736 | 0.0000 |
| 04-code-compress | 1 | with | pass | 79 | 0 | 236 | 0.0000 |
| 04-code-compress | 2 | without | fail | 29 | 0 | 736 | 0.0000 |
| 04-code-compress | 2 | with | pass | 80 | 0 | 236 | 0.0000 |
| 04-code-compress | 3 | with | pass | 78 | 0 | 236 | 0.0000 |
| 04-code-compress | 3 | without | fail | 31 | 0 | 736 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | Quote |
| --- | --- | --- | --- | --- |
| headroom-fewer-tokens | supported | 78.6 | >= 60 (tol 0) | "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" |
| headroom-json-rows | supported | 1 | >= 1 (tol 0) | "Compress a 1000-row JSON tool result to ~50 most informative rows" |
| headroom-log-errors | not_supported | 0 | >= 1 (tol 0) | "Keep errors / stack traces / summary; drop passing tests" |
| headroom-search-bm25 | supported | 1 | >= 1 (tol 0) | "BM25-style relevance selection over grep/ripgrep output" |
| headroom-code-signatures | supported | 1 | >= 1 (tol 0) | "AST-aware code compression (signatures kept, bodies cut)" |
| headroom-verbosity-output | untestable | - | untestable here | "Model output (verbosity L2) \| baseline \| −25–30% \| ~28%" |
| headroom-upstream-ratios | untestable | - | untestable here | "Realistic savings on common agent workloads (numbers from the upstream Headroom benchmarks; the portable skill" |

- **headroom-log-errors** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **headroom-verbosity-output** (untestable): Untestable here: needs a live LLM answering prompts with and without the verbosity prompt. The local model endpoint at 127.0.0.1:18020 is down (the qwen4 container exits with a CUDA out-of-memory error), and no paid API is used.
- **headroom-upstream-ratios** (untestable): Untestable here as stated: the upstream workload datasets (100-result code search, SRE incident log, GitHub issue triage JSON) are not shipped with this skill or with skillclaim, so the exact before/after numbers cannot be reproduced. The headroom-fewer-tokens test measures the same promise on our own synthetic fixtures instead.

## Verify

```bash
node dist/cli.js verify results/headroom-command.json
```

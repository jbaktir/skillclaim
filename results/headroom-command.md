# skillclaim result: headroom (command)

Source: https://github.com/roman-ryzenadvanced/headroom-skill @ `118466d7737ebc42806c331e44bd251b5222d59b` (Apache-2.0)

## Environment

- Date: 2026-12-31T19:46:52.608Z
- Skill: headroom, SKILL.md sha256 `b202b09e29056967a04a3cd74bfd05218dcb867d84c8bd5db8946eb51b2cfdbc`, commit `118466d7737ebc42806c331e44bd251b5222d59b`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/headroom/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 5 run(s) per arm per task, arms: skill, placebo, none, seed 42, 5 task(s), 25 pairs
- Reproduce: `node dist/cli.js benchmark headroom`

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-log-compress | 5 | 0/5 | 0/5 | 0/5 | 0.0% | 0.0% [-43.4%, 43.4%] | [-43.4%, 43.4%] |
| 02-search-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% [38.6%, 100.0%] | [38.6%, 100.0%] |
| 03-json-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% [38.6%, 100.0%] | [38.6%, 100.0%] |
| 04-code-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% [38.6%, 100.0%] | [38.6%, 100.0%] |
| 05-context-window | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% [38.6%, 100.0%] | [38.6%, 100.0%] |
| ALL | 25 | 0/25 | 0/25 | 20/25 | +80.0% | +80.0% [56.7%, 91.1%] | [56.7%, 91.1%] |

Placebo control: an empty skill folder (no SKILL.md, no scripts) ran with the same prompt and tasks. Placebo pass rate 0.0% (0/25); skill vs placebo diff +80.0% [56.7%, 91.1%], interval above zero.

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 69 | 155 | +86 |
| Tokens in | 0 | 0 | 0 |
| Tokens out | 2318 | 357 | -1960 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-log-compress | 1 | none | fail | 85 | 0 | 1096 | 0.0000 |
| 01-log-compress | 1 | skill | fail | 124 | 0 | 615 | 0.0000 |
| 01-log-compress | 1 | placebo | fail | 75 | 0 | 1096 | 0.0000 |
| 01-log-compress | 2 | skill | fail | 174 | 0 | 615 | 0.0000 |
| 01-log-compress | 2 | placebo | fail | 59 | 0 | 1096 | 0.0000 |
| 01-log-compress | 2 | none | fail | 72 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | none | fail | 76 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | placebo | fail | 73 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | skill | fail | 198 | 0 | 615 | 0.0000 |
| 01-log-compress | 4 | none | fail | 83 | 0 | 1096 | 0.0000 |
| 01-log-compress | 4 | placebo | fail | 70 | 0 | 1096 | 0.0000 |
| 01-log-compress | 4 | skill | fail | 203 | 0 | 615 | 0.0000 |
| 01-log-compress | 5 | placebo | fail | 74 | 0 | 1096 | 0.0000 |
| 01-log-compress | 5 | skill | fail | 177 | 0 | 615 | 0.0000 |
| 01-log-compress | 5 | none | fail | 81 | 0 | 1096 | 0.0000 |
| 02-search-compress | 1 | none | fail | 59 | 0 | 844 | 0.0000 |
| 02-search-compress | 1 | placebo | fail | 62 | 0 | 844 | 0.0000 |
| 02-search-compress | 1 | skill | pass | 144 | 0 | 310 | 0.0000 |
| 02-search-compress | 2 | placebo | fail | 80 | 0 | 844 | 0.0000 |
| 02-search-compress | 2 | skill | pass | 147 | 0 | 310 | 0.0000 |
| 02-search-compress | 2 | none | fail | 76 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | none | fail | 73 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | placebo | fail | 76 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | skill | pass | 205 | 0 | 310 | 0.0000 |
| 02-search-compress | 4 | skill | pass | 193 | 0 | 310 | 0.0000 |
| 02-search-compress | 4 | placebo | fail | 51 | 0 | 844 | 0.0000 |
| 02-search-compress | 4 | none | fail | 55 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | placebo | fail | 49 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | none | fail | 46 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | skill | pass | 163 | 0 | 310 | 0.0000 |
| 03-json-compress | 1 | placebo | fail | 55 | 0 | 4010 | 0.0000 |
| 03-json-compress | 1 | skill | pass | 122 | 0 | 270 | 0.0000 |
| 03-json-compress | 1 | none | fail | 82 | 0 | 4010 | 0.0000 |
| 03-json-compress | 2 | none | fail | 79 | 0 | 4010 | 0.0000 |
| 03-json-compress | 2 | skill | pass | 145 | 0 | 270 | 0.0000 |
| 03-json-compress | 2 | placebo | fail | 89 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | placebo | fail | 55 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | none | fail | 76 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | skill | pass | 133 | 0 | 270 | 0.0000 |
| 03-json-compress | 4 | none | fail | 82 | 0 | 4010 | 0.0000 |
| 03-json-compress | 4 | placebo | fail | 65 | 0 | 4010 | 0.0000 |
| 03-json-compress | 4 | skill | pass | 152 | 0 | 270 | 0.0000 |
| 03-json-compress | 5 | none | fail | 77 | 0 | 4010 | 0.0000 |
| 03-json-compress | 5 | skill | pass | 181 | 0 | 270 | 0.0000 |
| 03-json-compress | 5 | placebo | fail | 80 | 0 | 4010 | 0.0000 |
| 04-code-compress | 1 | none | fail | 57 | 0 | 736 | 0.0000 |
| 04-code-compress | 1 | placebo | fail | 84 | 0 | 736 | 0.0000 |
| 04-code-compress | 1 | skill | pass | 107 | 0 | 236 | 0.0000 |
| 04-code-compress | 2 | skill | pass | 205 | 0 | 236 | 0.0000 |
| 04-code-compress | 2 | none | fail | 81 | 0 | 736 | 0.0000 |
| 04-code-compress | 2 | placebo | fail | 83 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | placebo | fail | 75 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | none | fail | 54 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | skill | pass | 104 | 0 | 236 | 0.0000 |
| 04-code-compress | 4 | placebo | fail | 60 | 0 | 736 | 0.0000 |
| 04-code-compress | 4 | none | fail | 76 | 0 | 736 | 0.0000 |
| 04-code-compress | 4 | skill | pass | 158 | 0 | 236 | 0.0000 |
| 04-code-compress | 5 | skill | pass | 139 | 0 | 236 | 0.0000 |
| 04-code-compress | 5 | none | fail | 75 | 0 | 736 | 0.0000 |
| 04-code-compress | 5 | placebo | fail | 72 | 0 | 736 | 0.0000 |
| 05-context-window | 1 | none | fail | 75 | 0 | 4902 | 0.0000 |
| 05-context-window | 1 | placebo | fail | 84 | 0 | 4902 | 0.0000 |
| 05-context-window | 1 | skill | pass | 176 | 0 | 356 | 0.0000 |
| 05-context-window | 2 | placebo | fail | 67 | 0 | 4902 | 0.0000 |
| 05-context-window | 2 | none | fail | 62 | 0 | 4902 | 0.0000 |
| 05-context-window | 2 | skill | pass | 147 | 0 | 356 | 0.0000 |
| 05-context-window | 3 | skill | pass | 132 | 0 | 356 | 0.0000 |
| 05-context-window | 3 | placebo | fail | 43 | 0 | 4902 | 0.0000 |
| 05-context-window | 3 | none | fail | 40 | 0 | 4902 | 0.0000 |
| 05-context-window | 4 | none | fail | 52 | 0 | 4902 | 0.0000 |
| 05-context-window | 4 | skill | pass | 110 | 0 | 356 | 0.0000 |
| 05-context-window | 4 | placebo | fail | 96 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | placebo | fail | 50 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | none | fail | 51 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | skill | pass | 136 | 0 | 356 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | Quote |
| --- | --- | --- | --- | --- |
| headroom-fewer-tokens | supported | 84.58 | >= 60 (tol 0) | "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" |
| headroom-json-rows | supported | 1 | >= 1 (tol 0) | "Compress a 1000-row JSON tool result to ~50 most informative rows" |
| headroom-log-errors | not_supported | 0 | >= 1 (tol 0) | "Keep errors / stack traces / summary; drop passing tests" |
| headroom-search-bm25 | supported | 1 | >= 1 (tol 0) | "BM25-style relevance selection over grep/ripgrep output" |
| headroom-code-signatures | supported | 1 | >= 1 (tol 0) | "AST-aware code compression (signatures kept, bodies cut)" |
| headroom-context-window | supported | 1 | >= 1 (tol 0) | "Drop oldest tool outputs first, keep system + recent turns" |
| headroom-verbosity-output | untestable | - | untestable here | "Model output (verbosity L2) \| baseline \| −25–30% \| ~28%" |
| headroom-upstream-ratios | untestable | - | untestable here | "Realistic savings on common agent workloads (numbers from the upstream Headroom benchmarks; the portable skill" |

- **headroom-log-errors** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **headroom-verbosity-output** (untestable): Untestable here in this benchmark: it needs a live LLM answering the same prompts with and without the verbosity prompt, and the headroom benchmark uses a deterministic command agent that does not call a model. No paid API is used.
- **headroom-upstream-ratios** (untestable): Untestable here as stated: the upstream workload datasets (100-result code search, SRE incident log, GitHub issue triage JSON) are not shipped with this skill or with skillclaim, so the exact before/after numbers cannot be reproduced. The headroom-fewer-tokens test measures the same promise on our own synthetic fixtures instead.

## Verify

```bash
node dist/cli.js verify results/headroom-command.json
```

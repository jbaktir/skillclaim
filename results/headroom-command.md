# skillclaim result: headroom (command)

Source: https://github.com/roman-ryzenadvanced/headroom-skill @ `118466d7737ebc42806c331e44bd251b5222d59b` (Apache-2.0)

## Environment

- Date: 2026-12-31T21:44:58.610Z
- Skill: headroom, SKILL.md sha256 `b202b09e29056967a04a3cd74bfd05218dcb867d84c8bd5db8946eb51b2cfdbc`, commit `118466d7737ebc42806c331e44bd251b5222d59b`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/headroom/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 5 run(s) per arm per task, arms: skill, placebo, none, seed 42, 5 task(s), 25 pairs
- Reproduce: `node dist/cli.js benchmark headroom`
- Prompt tokens (instruction words per arm): skill 1121, placebo 1121, none 0
- Prompt leak check: 0/5 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `b7829e2b131d3f04d35bf9bad83a4a7116f76873a83824a4f3b98600bcbce621` (benchmarks/headroom/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-log-compress | 5 | 0/5 | 0/5 | 0/5 | 0.0% | 0.0% | [0.0%, 0.0%] |
| 02-search-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 03-json-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 04-code-compress | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 05-context-window | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| ALL | 25 | 0/25 | 0/25 | 20/25 | +80.0% | +80.0% | [64.0%, 96.0%] |

Placebo control: a length-matched neutral instruction text (same instruction word count, no skill content or scripts) ran with the same prompt and tasks. Placebo pass rate 0.0% (0/25); skill vs placebo diff +80.0% [64.0%, 96.0%], interval above zero.

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 77 | 182 | +105 |
| Tokens in | 0 | 0 | 0 |
| Tokens out | 2318 | 357 | -1960 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-log-compress | 1 | none | fail | 78 | 0 | 1096 | 0.0000 |
| 01-log-compress | 1 | skill | fail | 175 | 0 | 615 | 0.0000 |
| 01-log-compress | 1 | placebo | fail | 88 | 0 | 1096 | 0.0000 |
| 01-log-compress | 2 | skill | fail | 121 | 0 | 615 | 0.0000 |
| 01-log-compress | 2 | placebo | fail | 86 | 0 | 1096 | 0.0000 |
| 01-log-compress | 2 | none | fail | 47 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | none | fail | 47 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | placebo | fail | 63 | 0 | 1096 | 0.0000 |
| 01-log-compress | 3 | skill | fail | 146 | 0 | 615 | 0.0000 |
| 01-log-compress | 4 | none | fail | 93 | 0 | 1096 | 0.0000 |
| 01-log-compress | 4 | placebo | fail | 83 | 0 | 1096 | 0.0000 |
| 01-log-compress | 4 | skill | fail | 220 | 0 | 615 | 0.0000 |
| 01-log-compress | 5 | placebo | fail | 79 | 0 | 1096 | 0.0000 |
| 01-log-compress | 5 | skill | fail | 203 | 0 | 615 | 0.0000 |
| 01-log-compress | 5 | none | fail | 83 | 0 | 1096 | 0.0000 |
| 02-search-compress | 1 | none | fail | 85 | 0 | 844 | 0.0000 |
| 02-search-compress | 1 | placebo | fail | 57 | 0 | 844 | 0.0000 |
| 02-search-compress | 1 | skill | pass | 184 | 0 | 310 | 0.0000 |
| 02-search-compress | 2 | placebo | fail | 75 | 0 | 844 | 0.0000 |
| 02-search-compress | 2 | skill | pass | 191 | 0 | 310 | 0.0000 |
| 02-search-compress | 2 | none | fail | 75 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | none | fail | 83 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | placebo | fail | 76 | 0 | 844 | 0.0000 |
| 02-search-compress | 3 | skill | pass | 186 | 0 | 310 | 0.0000 |
| 02-search-compress | 4 | skill | pass | 193 | 0 | 310 | 0.0000 |
| 02-search-compress | 4 | placebo | fail | 70 | 0 | 844 | 0.0000 |
| 02-search-compress | 4 | none | fail | 74 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | placebo | fail | 79 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | none | fail | 77 | 0 | 844 | 0.0000 |
| 02-search-compress | 5 | skill | pass | 171 | 0 | 310 | 0.0000 |
| 03-json-compress | 1 | placebo | fail | 82 | 0 | 4010 | 0.0000 |
| 03-json-compress | 1 | skill | pass | 211 | 0 | 270 | 0.0000 |
| 03-json-compress | 1 | none | fail | 82 | 0 | 4010 | 0.0000 |
| 03-json-compress | 2 | none | fail | 83 | 0 | 4010 | 0.0000 |
| 03-json-compress | 2 | skill | pass | 213 | 0 | 270 | 0.0000 |
| 03-json-compress | 2 | placebo | fail | 69 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | placebo | fail | 84 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | none | fail | 81 | 0 | 4010 | 0.0000 |
| 03-json-compress | 3 | skill | pass | 138 | 0 | 270 | 0.0000 |
| 03-json-compress | 4 | none | fail | 93 | 0 | 4010 | 0.0000 |
| 03-json-compress | 4 | placebo | fail | 92 | 0 | 4010 | 0.0000 |
| 03-json-compress | 4 | skill | pass | 201 | 0 | 270 | 0.0000 |
| 03-json-compress | 5 | none | fail | 82 | 0 | 4010 | 0.0000 |
| 03-json-compress | 5 | skill | pass | 205 | 0 | 270 | 0.0000 |
| 03-json-compress | 5 | placebo | fail | 87 | 0 | 4010 | 0.0000 |
| 04-code-compress | 1 | none | fail | 82 | 0 | 736 | 0.0000 |
| 04-code-compress | 1 | placebo | fail | 84 | 0 | 736 | 0.0000 |
| 04-code-compress | 1 | skill | pass | 199 | 0 | 236 | 0.0000 |
| 04-code-compress | 2 | skill | pass | 190 | 0 | 236 | 0.0000 |
| 04-code-compress | 2 | none | fail | 70 | 0 | 736 | 0.0000 |
| 04-code-compress | 2 | placebo | fail | 82 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | placebo | fail | 51 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | none | fail | 77 | 0 | 736 | 0.0000 |
| 04-code-compress | 3 | skill | pass | 190 | 0 | 236 | 0.0000 |
| 04-code-compress | 4 | placebo | fail | 75 | 0 | 736 | 0.0000 |
| 04-code-compress | 4 | none | fail | 62 | 0 | 736 | 0.0000 |
| 04-code-compress | 4 | skill | pass | 150 | 0 | 236 | 0.0000 |
| 04-code-compress | 5 | skill | pass | 140 | 0 | 236 | 0.0000 |
| 04-code-compress | 5 | none | fail | 65 | 0 | 736 | 0.0000 |
| 04-code-compress | 5 | placebo | fail | 90 | 0 | 736 | 0.0000 |
| 05-context-window | 1 | none | fail | 79 | 0 | 4902 | 0.0000 |
| 05-context-window | 1 | placebo | fail | 82 | 0 | 4902 | 0.0000 |
| 05-context-window | 1 | skill | pass | 172 | 0 | 356 | 0.0000 |
| 05-context-window | 2 | placebo | fail | 85 | 0 | 4902 | 0.0000 |
| 05-context-window | 2 | none | fail | 50 | 0 | 4902 | 0.0000 |
| 05-context-window | 2 | skill | pass | 157 | 0 | 356 | 0.0000 |
| 05-context-window | 3 | skill | pass | 189 | 0 | 356 | 0.0000 |
| 05-context-window | 3 | placebo | fail | 75 | 0 | 4902 | 0.0000 |
| 05-context-window | 3 | none | fail | 92 | 0 | 4902 | 0.0000 |
| 05-context-window | 4 | none | fail | 97 | 0 | 4902 | 0.0000 |
| 05-context-window | 4 | skill | pass | 241 | 0 | 356 | 0.0000 |
| 05-context-window | 4 | placebo | fail | 97 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | placebo | fail | 52 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | none | fail | 94 | 0 | 4902 | 0.0000 |
| 05-context-window | 5 | skill | pass | 175 | 0 | 356 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| headroom-fewer-tokens | supported | 84.58 | >= 60 (tol 0) | n=25 | "60–95% fewer tokens · no proxy required · drop-in agent rules · helper scripts · reversible" |
| headroom-json-rows | inconclusive | 1 | >= 1 (tol 0) | n=5 | "Compress a 1000-row JSON tool result to ~50 most informative rows" |
| headroom-log-errors | inconclusive | 0 | >= 1 (tol 0) | n=5 | "Keep errors / stack traces / summary; drop passing tests" |
| headroom-search-bm25 | inconclusive | 1 | >= 1 (tol 0) | n=5 | "BM25-style relevance selection over grep/ripgrep output" |
| headroom-code-signatures | inconclusive | 1 | >= 1 (tol 0) | n=5 | "AST-aware code compression (signatures kept, bodies cut)" |
| headroom-context-window | inconclusive | 1 | >= 1 (tol 0) | n=5 | "Drop oldest tool outputs first, keep system + recent turns" |
| headroom-verbosity-output | untestable | - | untestable here | n=- | "Model output (verbosity L2) \| baseline \| −25–30% \| ~28%" |
| headroom-upstream-ratios | untestable | - | untestable here | n=- | "Realistic savings on common agent workloads (numbers from the upstream Headroom benchmarks; the portable skill" |

- **headroom-json-rows** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3). Measured 1 compared with expected >= 1.
- **headroom-log-errors** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3); 95% interval [0.0%, 0.0%] crosses zero. Measured 0 compared with expected >= 1.
- **headroom-search-bm25** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3). Measured 1 compared with expected >= 1.
- **headroom-code-signatures** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3). Measured 1 compared with expected >= 1.
- **headroom-context-window** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3). Measured 1 compared with expected >= 1.
- **headroom-verbosity-output** (untestable): Untestable here in this benchmark: it needs a live LLM answering the same prompts with and without the verbosity prompt, and the headroom benchmark uses a deterministic command agent that does not call a model. No paid API is used.
- **headroom-upstream-ratios** (untestable): Untestable here as stated: the upstream workload datasets (100-result code search, SRE incident log, GitHub issue triage JSON) are not shipped with this skill or with skillclaim, so the exact before/after numbers cannot be reproduced. The headroom-fewer-tokens test measures the same promise on our own synthetic fixtures instead.

## Verify

```bash
node dist/cli.js verify results/headroom-command.json
```

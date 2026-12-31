# skillclaim result: rtk (command)

Source: https://github.com/rtk-ai/rtk @ `33b7d8bbf049665a2092c3b2817087635f9ebe6f` (Apache-2.0 + BUSL-1.1 (default rtk and rtk-proxy); benchmarks use the Apache-2.0 rtk-oss binary only)

## Environment

- Date: 2026-12-31T20:27:47.466Z
- Skill: rtk, SKILL.md sha256 `472c46ab6db7f6c9ca31bd2a6eb445c20f4aeb9128af3c29978c93586b1c0d53`, commit `33b7d8bbf049665a2092c3b2817087635f9ebe6f`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/rtk/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 1 run(s) per arm per task, arms: skill, placebo, none, seed 42, 9 task(s), 9 pairs
- Reproduce: `RTK_BIN=/path/to/rtk-oss-1.4.0/downloaded/or/leave/unset-to-download node dist/cli.js benchmark rtk --out results --cache .skillclaim-cache`

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-git-status | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 02-git-diff | 1 | 0/1 | 0/1 | 0/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| 03-git-log | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 04-npm-test | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 05-ls-r | 1 | 0/1 | 0/1 | 0/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| 06-long-log | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 07-max-cut | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 08-latency | 1 | 0/1 | 0/1 | 0/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| 09-opencode | 1 | 1/1 | 1/1 | 1/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| ALL | 9 | 1/9 | 1/9 | 6/9 | +55.6% | +55.6% | [16.6%, 76.5%] |

Placebo control: an empty skill folder (no SKILL.md, no scripts) ran with the same prompt and tasks. Placebo pass rate 11.1% (1/9); skill vs placebo diff +55.6% [16.6%, 76.5%], interval above zero.

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 1025 | 1197 | +172 |
| Tokens in | 19524 | 19508 | -16 |
| Tokens out | 1042 | 138 | -904 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-git-status | 1 | none | fail | 151 | - | 415 | 0.0000 |
| 01-git-status | 1 | skill | pass | 147 | - | 91 | 0.0000 |
| 01-git-status | 1 | placebo | fail | 151 | - | 415 | 0.0000 |
| 02-git-diff | 1 | skill | fail | 128 | - | 262 | 0.0000 |
| 02-git-diff | 1 | placebo | fail | 122 | - | 270 | 0.0000 |
| 02-git-diff | 1 | none | fail | 193 | - | 270 | 0.0000 |
| 03-git-log | 1 | none | fail | 146 | - | 713 | 0.0000 |
| 03-git-log | 1 | placebo | fail | 125 | - | 713 | 0.0000 |
| 03-git-log | 1 | skill | pass | 185 | - | 150 | 0.0000 |
| 04-npm-test | 1 | none | fail | 632 | - | 626 | 0.0000 |
| 04-npm-test | 1 | placebo | fail | 436 | - | 626 | 0.0000 |
| 04-npm-test | 1 | skill | pass | 465 | - | 58 | 0.0000 |
| 05-ls-r | 1 | placebo | fail | 178 | - | 103 | 0.0000 |
| 05-ls-r | 1 | skill | fail | 156 | - | 103 | 0.0000 |
| 05-ls-r | 1 | none | fail | 171 | - | 103 | 0.0000 |
| 06-long-log | 1 | none | fail | 216 | - | 7036 | 0.0000 |
| 06-long-log | 1 | placebo | fail | 185 | - | 7036 | 0.0000 |
| 06-long-log | 1 | skill | pass | 222 | - | 241 | 0.0000 |
| 07-max-cut | 1 | placebo | fail | 730 | - | 0 | 0.0000 |
| 07-max-cut | 1 | skill | pass | 743 | - | 96.57 | 0.0000 |
| 07-max-cut | 1 | none | fail | 858 | - | 0 | 0.0000 |
| 08-latency | 1 | none | fail | 266 | - | 4 | 0.0000 |
| 08-latency | 1 | placebo | fail | 359 | - | 8 | 0.0000 |
| 08-latency | 1 | skill | fail | 671 | - | 25 | 0.0000 |
| 09-opencode | 1 | skill | pass | 8057 | 19508 | 213 | 0.0000 |
| 09-opencode | 1 | placebo | pass | 8011 | 19832 | 236 | 0.0000 |
| 09-opencode | 1 | none | pass | 6592 | 19524 | 211 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | Quote |
| --- | --- | --- | --- | --- |
| rtk-output-90 | supported | 1 | >= 1 (tol 0) | "up to 90% less command output" |
| rtk-compress | not_supported | 0.666667 | >= 1 (tol 0) | "Test runs, diffs, logs and builds are compressed before your agent reads them." |
| rtk-every-filter-20 | not_supported | 0.666667 | >= 1 (tol 0) | "every filter has to cut at least 20% to ship" |
| rtk-100-25ms-noconfig | not_supported | 0 | >= 1 (tol 0) | "100+ commands, under 25 ms per command, no config" |
| rtk-opencode-plugin | supported | 1.63 | > 0 (tol 0) | "The hook rewrites shell commands." |
| rtk-honest-note | untestable | - | untestable here | "a 90% cut in command output is not a 90% cut in cost" |
| rtk-token-cost-api | untestable | - | untestable here | "RTK Pro, token counts are estimated as bytes / 4, and per-agent token and cost accounting (rtk gain, cc-econom" |

- **rtk-compress** (not_supported): Measured 0.666667 compared with expected >= 1 (tolerance 0).
- **rtk-every-filter-20** (not_supported): Measured 0.666667 compared with expected >= 1 (tolerance 0).
- **rtk-100-25ms-noconfig** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **rtk-honest-note** (untestable): A caveat about how to read output savings, not a measurable product claim. The test reports output bytes only and records local cost 0.
- **rtk-token-cost-api** (untestable): Token and cost API paths need paid Anthropic/Claude Code sessions, pipelines, and the BUSL rtk-proxy daemon. This benchmark never calls a paid API and never downloads the BUSL binary.

## Verify

```bash
node dist/cli.js verify results/rtk-command.json
```

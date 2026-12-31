# skillclaim result: rtk (command)

Source: https://github.com/rtk-ai/rtk @ `33b7d8bbf049665a2092c3b2817087635f9ebe6f` (Apache-2.0 + BUSL-1.1 (default rtk and rtk-proxy); benchmarks use the Apache-2.0 rtk-oss binary only)

## Environment

- Date: 2026-12-31T21:57:58.209Z
- Skill: rtk, SKILL.md sha256 `472c46ab6db7f6c9ca31bd2a6eb445c20f4aeb9128af3c29978c93586b1c0d53`, commit `33b7d8bbf049665a2092c3b2817087635f9ebe6f`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/rtk/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 5 run(s) per arm per task, arms: skill, placebo, none, seed 42, 9 task(s), 45 pairs
- Reproduce: `RTK_BIN=/path/to/rtk-oss-1.4.0/downloaded/or/leave/unset-to-download node dist/cli.js benchmark rtk --out results --cache .skillclaim-cache`
- Prompt tokens (instruction words per arm): skill 0, placebo 0, none 0
- Prompt leak check: 0/9 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `7fc6897579f8cc1b8b20b425c9e9b556dfa818d82a307010d45afdee60090eb4` (benchmarks/rtk/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-git-status | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 02-git-diff | 5 | 0/5 | 0/5 | 0/5 | 0.0% | 0.0% | [0.0%, 0.0%] |
| 03-git-log | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 04-npm-test | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 05-ls-r | 5 | 0/5 | 0/5 | 0/5 | 0.0% | 0.0% | [0.0%, 0.0%] |
| 06-long-log | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 07-max-cut | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 08-latency | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 09-opencode | 5 | 5/5 | 5/5 | 5/5 | 0.0% | 0.0% | [0.0%, 0.0%] |
| ALL | 45 | 5/45 | 5/45 | 35/45 | +66.7% | +66.7% | [53.3%, 80.0%] |

Placebo control: same harness and prompt without the tool or plugin ran with the same prompt and tasks. Placebo pass rate 11.1% (5/45); skill vs placebo diff +66.7% [53.3%, 80.0%], interval above zero.

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 1659 | 1783 | +123 |
| Tokens in | 19666 | 22256 | +2590 |
| Tokens out | 1048 | 141 | -907 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-git-status | 1 | none | fail | 218 | - | 415 | 0.0000 |
| 01-git-status | 1 | skill | pass | 219 | - | 91 | 0.0000 |
| 01-git-status | 1 | placebo | fail | 254 | - | 415 | 0.0000 |
| 01-git-status | 2 | skill | pass | 209 | - | 91 | 0.0000 |
| 01-git-status | 2 | placebo | fail | 149 | - | 415 | 0.0000 |
| 01-git-status | 2 | none | fail | 190 | - | 415 | 0.0000 |
| 01-git-status | 3 | none | fail | 225 | - | 415 | 0.0000 |
| 01-git-status | 3 | placebo | fail | 232 | - | 415 | 0.0000 |
| 01-git-status | 3 | skill | pass | 241 | - | 91 | 0.0000 |
| 01-git-status | 4 | none | fail | 200 | - | 415 | 0.0000 |
| 01-git-status | 4 | placebo | fail | 233 | - | 415 | 0.0000 |
| 01-git-status | 4 | skill | pass | 204 | - | 91 | 0.0000 |
| 01-git-status | 5 | placebo | fail | 233 | - | 415 | 0.0000 |
| 01-git-status | 5 | skill | pass | 243 | - | 91 | 0.0000 |
| 01-git-status | 5 | none | fail | 221 | - | 415 | 0.0000 |
| 02-git-diff | 1 | none | fail | 198 | - | 270 | 0.0000 |
| 02-git-diff | 1 | placebo | fail | 174 | - | 270 | 0.0000 |
| 02-git-diff | 1 | skill | fail | 235 | - | 262 | 0.0000 |
| 02-git-diff | 2 | placebo | fail | 219 | - | 270 | 0.0000 |
| 02-git-diff | 2 | skill | fail | 238 | - | 262 | 0.0000 |
| 02-git-diff | 2 | none | fail | 213 | - | 270 | 0.0000 |
| 02-git-diff | 3 | none | fail | 192 | - | 270 | 0.0000 |
| 02-git-diff | 3 | placebo | fail | 209 | - | 270 | 0.0000 |
| 02-git-diff | 3 | skill | fail | 222 | - | 262 | 0.0000 |
| 02-git-diff | 4 | skill | fail | 196 | - | 262 | 0.0000 |
| 02-git-diff | 4 | placebo | fail | 200 | - | 270 | 0.0000 |
| 02-git-diff | 4 | none | fail | 213 | - | 270 | 0.0000 |
| 02-git-diff | 5 | placebo | fail | 185 | - | 270 | 0.0000 |
| 02-git-diff | 5 | none | fail | 208 | - | 270 | 0.0000 |
| 02-git-diff | 5 | skill | fail | 203 | - | 262 | 0.0000 |
| 03-git-log | 1 | placebo | fail | 217 | - | 713 | 0.0000 |
| 03-git-log | 1 | skill | pass | 203 | - | 150 | 0.0000 |
| 03-git-log | 1 | none | fail | 217 | - | 713 | 0.0000 |
| 03-git-log | 2 | none | fail | 211 | - | 713 | 0.0000 |
| 03-git-log | 2 | skill | pass | 196 | - | 150 | 0.0000 |
| 03-git-log | 2 | placebo | fail | 209 | - | 713 | 0.0000 |
| 03-git-log | 3 | placebo | fail | 200 | - | 713 | 0.0000 |
| 03-git-log | 3 | none | fail | 197 | - | 713 | 0.0000 |
| 03-git-log | 3 | skill | pass | 191 | - | 150 | 0.0000 |
| 03-git-log | 4 | none | fail | 159 | - | 713 | 0.0000 |
| 03-git-log | 4 | placebo | fail | 190 | - | 713 | 0.0000 |
| 03-git-log | 4 | skill | pass | 215 | - | 150 | 0.0000 |
| 03-git-log | 5 | none | fail | 210 | - | 713 | 0.0000 |
| 03-git-log | 5 | skill | pass | 210 | - | 150 | 0.0000 |
| 03-git-log | 5 | placebo | fail | 215 | - | 713 | 0.0000 |
| 04-npm-test | 1 | none | fail | 643 | - | 628 | 0.0000 |
| 04-npm-test | 1 | placebo | fail | 657 | - | 626 | 0.0000 |
| 04-npm-test | 1 | skill | pass | 663 | - | 58 | 0.0000 |
| 04-npm-test | 2 | skill | pass | 578 | - | 58 | 0.0000 |
| 04-npm-test | 2 | none | fail | 664 | - | 628 | 0.0000 |
| 04-npm-test | 2 | placebo | fail | 596 | - | 628 | 0.0000 |
| 04-npm-test | 3 | placebo | fail | 581 | - | 627 | 0.0000 |
| 04-npm-test | 3 | none | fail | 595 | - | 628 | 0.0000 |
| 04-npm-test | 3 | skill | pass | 581 | - | 58 | 0.0000 |
| 04-npm-test | 4 | placebo | fail | 576 | - | 627 | 0.0000 |
| 04-npm-test | 4 | none | fail | 599 | - | 627 | 0.0000 |
| 04-npm-test | 4 | skill | pass | 514 | - | 58 | 0.0000 |
| 04-npm-test | 5 | skill | pass | 575 | - | 58 | 0.0000 |
| 04-npm-test | 5 | none | fail | 503 | - | 628 | 0.0000 |
| 04-npm-test | 5 | placebo | fail | 590 | - | 626 | 0.0000 |
| 05-ls-r | 1 | none | fail | 277 | - | 103 | 0.0000 |
| 05-ls-r | 1 | placebo | fail | 257 | - | 103 | 0.0000 |
| 05-ls-r | 1 | skill | fail | 247 | - | 103 | 0.0000 |
| 05-ls-r | 2 | placebo | fail | 258 | - | 103 | 0.0000 |
| 05-ls-r | 2 | none | fail | 214 | - | 103 | 0.0000 |
| 05-ls-r | 2 | skill | fail | 151 | - | 103 | 0.0000 |
| 05-ls-r | 3 | skill | fail | 221 | - | 103 | 0.0000 |
| 05-ls-r | 3 | placebo | fail | 263 | - | 103 | 0.0000 |
| 05-ls-r | 3 | none | fail | 246 | - | 103 | 0.0000 |
| 05-ls-r | 4 | none | fail | 222 | - | 103 | 0.0000 |
| 05-ls-r | 4 | skill | fail | 192 | - | 103 | 0.0000 |
| 05-ls-r | 4 | placebo | fail | 242 | - | 103 | 0.0000 |
| 05-ls-r | 5 | placebo | fail | 239 | - | 103 | 0.0000 |
| 05-ls-r | 5 | none | fail | 198 | - | 103 | 0.0000 |
| 05-ls-r | 5 | skill | fail | 269 | - | 103 | 0.0000 |
| 06-long-log | 1 | none | fail | 247 | - | 7036 | 0.0000 |
| 06-long-log | 1 | placebo | fail | 296 | - | 7036 | 0.0000 |
| 06-long-log | 1 | skill | pass | 167 | - | 241 | 0.0000 |
| 06-long-log | 2 | skill | pass | 242 | - | 241 | 0.0000 |
| 06-long-log | 2 | placebo | fail | 233 | - | 7036 | 0.0000 |
| 06-long-log | 2 | none | fail | 214 | - | 7036 | 0.0000 |
| 06-long-log | 3 | placebo | fail | 192 | - | 7036 | 0.0000 |
| 06-long-log | 3 | skill | pass | 203 | - | 241 | 0.0000 |
| 06-long-log | 3 | none | fail | 217 | - | 7036 | 0.0000 |
| 06-long-log | 4 | placebo | fail | 226 | - | 7036 | 0.0000 |
| 06-long-log | 4 | skill | pass | 182 | - | 241 | 0.0000 |
| 06-long-log | 4 | none | fail | 233 | - | 7036 | 0.0000 |
| 06-long-log | 5 | placebo | fail | 199 | - | 7036 | 0.0000 |
| 06-long-log | 5 | skill | pass | 226 | - | 241 | 0.0000 |
| 06-long-log | 5 | none | fail | 228 | - | 7036 | 0.0000 |
| 07-max-cut | 1 | placebo | fail | 761 | - | 0 | 0.0000 |
| 07-max-cut | 1 | none | fail | 873 | - | 0 | 0.0000 |
| 07-max-cut | 1 | skill | pass | 684 | - | 96.57 | 0.0000 |
| 07-max-cut | 2 | none | fail | 776 | - | 0 | 0.0000 |
| 07-max-cut | 2 | skill | pass | 833 | - | 96.57 | 0.0000 |
| 07-max-cut | 2 | placebo | fail | 868 | - | 0 | 0.0000 |
| 07-max-cut | 3 | skill | pass | 769 | - | 96.57 | 0.0000 |
| 07-max-cut | 3 | none | fail | 790 | - | 0 | 0.0000 |
| 07-max-cut | 3 | placebo | fail | 838 | - | 0 | 0.0000 |
| 07-max-cut | 4 | none | fail | 755 | - | 0 | 0.0000 |
| 07-max-cut | 4 | placebo | fail | 794 | - | 0 | 0.0000 |
| 07-max-cut | 4 | skill | pass | 842 | - | 96.57 | 0.0000 |
| 07-max-cut | 5 | placebo | fail | 923 | - | 0 | 0.0000 |
| 07-max-cut | 5 | skill | pass | 738 | - | 96.57 | 0.0000 |
| 07-max-cut | 5 | none | fail | 772 | - | 0 | 0.0000 |
| 08-latency | 1 | placebo | fail | 352 | - | 8 | 0.0000 |
| 08-latency | 1 | skill | pass | 667 | - | 22 | 0.0000 |
| 08-latency | 1 | none | fail | 326 | - | 8 | 0.0000 |
| 08-latency | 2 | skill | pass | 652 | - | 24 | 0.0000 |
| 08-latency | 2 | none | fail | 350 | - | 8 | 0.0000 |
| 08-latency | 2 | placebo | fail | 314 | - | 8 | 0.0000 |
| 08-latency | 3 | none | fail | 252 | - | 3 | 0.0000 |
| 08-latency | 3 | placebo | fail | 325 | - | 8 | 0.0000 |
| 08-latency | 3 | skill | pass | 631 | - | 23 | 0.0000 |
| 08-latency | 4 | skill | pass | 634 | - | 19 | 0.0000 |
| 08-latency | 4 | none | fail | 300 | - | 6 | 0.0000 |
| 08-latency | 4 | placebo | fail | 302 | - | 8 | 0.0000 |
| 08-latency | 5 | skill | pass | 626 | - | 23 | 0.0000 |
| 08-latency | 5 | none | fail | 336 | - | 7 | 0.0000 |
| 08-latency | 5 | placebo | fail | 340 | - | 8 | 0.0000 |
| 09-opencode | 1 | skill | pass | 10956 | 19522 | 181 | 0.0000 |
| 09-opencode | 1 | none | pass | 12395 | 19876 | 300 | 0.0000 |
| 09-opencode | 1 | placebo | pass | 12012 | 19815 | 298 | 0.0000 |
| 09-opencode | 2 | none | pass | 13533 | 19539 | 251 | 0.0000 |
| 09-opencode | 2 | placebo | pass | 8503 | 19562 | 266 | 0.0000 |
| 09-opencode | 2 | skill | pass | 15843 | 33088 | 362 | 0.0000 |
| 09-opencode | 3 | placebo | pass | 10767 | 19819 | 259 | 0.0000 |
| 09-opencode | 3 | none | pass | 11822 | 19564 | 220 | 0.0000 |
| 09-opencode | 3 | skill | pass | 14515 | 19546 | 260 | 0.0000 |
| 09-opencode | 4 | skill | pass | 11256 | 19604 | 232 | 0.0000 |
| 09-opencode | 4 | placebo | pass | 12580 | 19710 | 175 | 0.0000 |
| 09-opencode | 4 | none | pass | 11415 | 19770 | 309 | 0.0000 |
| 09-opencode | 5 | skill | pass | 12341 | 19519 | 208 | 0.0000 |
| 09-opencode | 5 | placebo | pass | 11918 | 19572 | 194 | 0.0000 |
| 09-opencode | 5 | none | pass | 11604 | 19579 | 225 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| rtk-output-90 | inconclusive | 1 | >= 1 (tol 0) | n=5 | "up to 90% less command output" |
| rtk-compress | not_supported | 0.666667 | >= 1 (tol 0) | n=15 | "Test runs, diffs, logs and builds are compressed before your agent reads them." |
| rtk-every-filter-20 | not_supported | 0.666667 | >= 1 (tol 0) | n=30 | "every filter has to cut at least 20% to ship" |
| rtk-100-25ms-noconfig | inconclusive | 1 | >= 1 (tol 0) | n=5 | "100+ commands, under 25 ms per command, no config" |
| rtk-opencode-plugin | inconclusive | -13 | > 0 (tol 0) | n=5 | "The hook rewrites shell commands." |
| rtk-honest-note | untestable | - | untestable here | n=- | "a 90% cut in command output is not a 90% cut in cost" |
| rtk-token-cost-api | untestable | - | untestable here | n=- | "RTK Pro, token counts are estimated as bytes / 4, and per-agent token and cost accounting (rtk gain, cc-econom" |

- **rtk-output-90** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3). Measured 1 compared with expected >= 1.
- **rtk-compress** (not_supported): Measured 0.666667 compared with expected >= 1 (tolerance 0).
- **rtk-every-filter-20** (not_supported): Measured 0.666667 compared with expected >= 1 (tolerance 0).
- **rtk-100-25ms-noconfig** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3). Measured 1 compared with expected >= 1.
- **rtk-opencode-plugin** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3); 95% interval [-4087.0%, 126.0%] crosses zero. Measured -13 compared with expected > 0.
- **rtk-honest-note** (untestable): A caveat about how to read output savings, not a measurable product claim. The test reports output bytes only and records local cost 0.
- **rtk-token-cost-api** (untestable): Token and cost API paths need paid Anthropic/Claude Code sessions, pipelines, and the BUSL rtk-proxy daemon. This benchmark never calls a paid API and never downloads the BUSL binary.

## Verify

```bash
node dist/cli.js verify results/rtk-command.json
```

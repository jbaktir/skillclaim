# skillclaim result: rtk (command)

Source: https://github.com/rtk-ai/rtk @ `33b7d8bbf049665a2092c3b2817087635f9ebe6f` (Apache-2.0 + BUSL-1.1 (default rtk and rtk-proxy); benchmarks use the Apache-2.0 rtk-oss binary only)

## Environment

- Date: 2026-12-31T22:27:26.748Z
- Skill: rtk, SKILL.md sha256 `472c46ab6db7f6c9ca31bd2a6eb445c20f4aeb9128af3c29978c93586b1c0d53`, commit `33b7d8bbf049665a2092c3b2817087635f9ebe6f`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/rtk/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 5 run(s) per arm per task, arms: skill, placebo, none, seed 42, 13 task(s), 65 pairs
- Reproduce: `RTK_BIN=/path/to/rtk-oss-1.4.0/downloaded/or/leave/unset-to-download node dist/cli.js benchmark rtk --out results --cache .skillclaim-cache`
- Prompt tokens (cl100k instruction tokens per arm): skill 0, placebo 0, none 0
- Prompt leak check: 0/13 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `41a2e4588f05f40aed6f9abd6926a3a63bbf0041c0ff8d893754e7d48d7a0706` (benchmarks/rtk/manifest.json)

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
| 10-max-cut-build | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 11-max-cut-service | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 12-latency-log | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 13-latency-git-log | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| ALL | 65 | 5/65 | 5/65 | 55/65 | +76.9% | +76.9% | [66.2%, 86.2%] |

Placebo control: same harness and prompt without the tool or plugin ran with the same prompt and tasks. Placebo pass rate 7.7% (5/65); skill vs placebo diff +76.9% [66.2%, 86.2%], interval above zero.

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 1575 | 1581 | +7 |
| Tokens in | 19580 | 19562 | -18 |
| Tokens out | 724 | 118 | -606 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-git-status | 1 | none | fail | 263 | - | 415 | 0.0000 |
| 01-git-status | 1 | skill | pass | 240 | - | 91 | 0.0000 |
| 01-git-status | 1 | placebo | fail | 191 | - | 415 | 0.0000 |
| 01-git-status | 2 | skill | pass | 253 | - | 91 | 0.0000 |
| 01-git-status | 2 | placebo | fail | 247 | - | 415 | 0.0000 |
| 01-git-status | 2 | none | fail | 136 | - | 415 | 0.0000 |
| 01-git-status | 3 | none | fail | 254 | - | 415 | 0.0000 |
| 01-git-status | 3 | placebo | fail | 193 | - | 415 | 0.0000 |
| 01-git-status | 3 | skill | pass | 224 | - | 91 | 0.0000 |
| 01-git-status | 4 | none | fail | 218 | - | 415 | 0.0000 |
| 01-git-status | 4 | placebo | fail | 232 | - | 415 | 0.0000 |
| 01-git-status | 4 | skill | pass | 237 | - | 91 | 0.0000 |
| 01-git-status | 5 | placebo | fail | 248 | - | 415 | 0.0000 |
| 01-git-status | 5 | skill | pass | 240 | - | 91 | 0.0000 |
| 01-git-status | 5 | none | fail | 231 | - | 415 | 0.0000 |
| 02-git-diff | 1 | none | fail | 243 | - | 270 | 0.0000 |
| 02-git-diff | 1 | placebo | fail | 207 | - | 270 | 0.0000 |
| 02-git-diff | 1 | skill | fail | 209 | - | 262 | 0.0000 |
| 02-git-diff | 2 | placebo | fail | 178 | - | 270 | 0.0000 |
| 02-git-diff | 2 | skill | fail | 252 | - | 262 | 0.0000 |
| 02-git-diff | 2 | none | fail | 250 | - | 270 | 0.0000 |
| 02-git-diff | 3 | none | fail | 251 | - | 270 | 0.0000 |
| 02-git-diff | 3 | placebo | fail | 244 | - | 270 | 0.0000 |
| 02-git-diff | 3 | skill | fail | 256 | - | 262 | 0.0000 |
| 02-git-diff | 4 | skill | fail | 165 | - | 262 | 0.0000 |
| 02-git-diff | 4 | placebo | fail | 212 | - | 270 | 0.0000 |
| 02-git-diff | 4 | none | fail | 186 | - | 270 | 0.0000 |
| 02-git-diff | 5 | placebo | fail | 239 | - | 270 | 0.0000 |
| 02-git-diff | 5 | none | fail | 228 | - | 270 | 0.0000 |
| 02-git-diff | 5 | skill | fail | 229 | - | 262 | 0.0000 |
| 03-git-log | 1 | placebo | fail | 189 | - | 713 | 0.0000 |
| 03-git-log | 1 | skill | pass | 238 | - | 150 | 0.0000 |
| 03-git-log | 1 | none | fail | 223 | - | 713 | 0.0000 |
| 03-git-log | 2 | none | fail | 217 | - | 713 | 0.0000 |
| 03-git-log | 2 | skill | pass | 225 | - | 150 | 0.0000 |
| 03-git-log | 2 | placebo | fail | 208 | - | 713 | 0.0000 |
| 03-git-log | 3 | placebo | fail | 227 | - | 713 | 0.0000 |
| 03-git-log | 3 | none | fail | 244 | - | 713 | 0.0000 |
| 03-git-log | 3 | skill | pass | 246 | - | 150 | 0.0000 |
| 03-git-log | 4 | none | fail | 191 | - | 713 | 0.0000 |
| 03-git-log | 4 | placebo | fail | 244 | - | 713 | 0.0000 |
| 03-git-log | 4 | skill | pass | 199 | - | 150 | 0.0000 |
| 03-git-log | 5 | none | fail | 206 | - | 713 | 0.0000 |
| 03-git-log | 5 | skill | pass | 255 | - | 150 | 0.0000 |
| 03-git-log | 5 | placebo | fail | 246 | - | 713 | 0.0000 |
| 04-npm-test | 1 | none | fail | 705 | - | 627 | 0.0000 |
| 04-npm-test | 1 | placebo | fail | 540 | - | 625 | 0.0000 |
| 04-npm-test | 1 | skill | pass | 662 | - | 58 | 0.0000 |
| 04-npm-test | 2 | skill | pass | 731 | - | 58 | 0.0000 |
| 04-npm-test | 2 | none | fail | 602 | - | 627 | 0.0000 |
| 04-npm-test | 2 | placebo | fail | 680 | - | 626 | 0.0000 |
| 04-npm-test | 3 | placebo | fail | 713 | - | 626 | 0.0000 |
| 04-npm-test | 3 | none | fail | 614 | - | 628 | 0.0000 |
| 04-npm-test | 3 | skill | pass | 633 | - | 58 | 0.0000 |
| 04-npm-test | 4 | placebo | fail | 689 | - | 625 | 0.0000 |
| 04-npm-test | 4 | none | fail | 644 | - | 627 | 0.0000 |
| 04-npm-test | 4 | skill | pass | 511 | - | 58 | 0.0000 |
| 04-npm-test | 5 | skill | pass | 546 | - | 58 | 0.0000 |
| 04-npm-test | 5 | none | fail | 567 | - | 628 | 0.0000 |
| 04-npm-test | 5 | placebo | fail | 545 | - | 627 | 0.0000 |
| 05-ls-r | 1 | none | fail | 244 | - | 103 | 0.0000 |
| 05-ls-r | 1 | placebo | fail | 189 | - | 103 | 0.0000 |
| 05-ls-r | 1 | skill | fail | 217 | - | 103 | 0.0000 |
| 05-ls-r | 2 | placebo | fail | 237 | - | 103 | 0.0000 |
| 05-ls-r | 2 | none | fail | 237 | - | 103 | 0.0000 |
| 05-ls-r | 2 | skill | fail | 284 | - | 103 | 0.0000 |
| 05-ls-r | 3 | skill | fail | 252 | - | 103 | 0.0000 |
| 05-ls-r | 3 | placebo | fail | 246 | - | 103 | 0.0000 |
| 05-ls-r | 3 | none | fail | 218 | - | 103 | 0.0000 |
| 05-ls-r | 4 | none | fail | 259 | - | 103 | 0.0000 |
| 05-ls-r | 4 | skill | fail | 205 | - | 103 | 0.0000 |
| 05-ls-r | 4 | placebo | fail | 263 | - | 103 | 0.0000 |
| 05-ls-r | 5 | placebo | fail | 261 | - | 103 | 0.0000 |
| 05-ls-r | 5 | none | fail | 256 | - | 103 | 0.0000 |
| 05-ls-r | 5 | skill | fail | 253 | - | 103 | 0.0000 |
| 06-long-log | 1 | none | fail | 157 | - | 7036 | 0.0000 |
| 06-long-log | 1 | placebo | fail | 213 | - | 7036 | 0.0000 |
| 06-long-log | 1 | skill | pass | 215 | - | 241 | 0.0000 |
| 06-long-log | 2 | skill | pass | 215 | - | 241 | 0.0000 |
| 06-long-log | 2 | placebo | fail | 192 | - | 7036 | 0.0000 |
| 06-long-log | 2 | none | fail | 214 | - | 7036 | 0.0000 |
| 06-long-log | 3 | placebo | fail | 176 | - | 7036 | 0.0000 |
| 06-long-log | 3 | skill | pass | 201 | - | 241 | 0.0000 |
| 06-long-log | 3 | none | fail | 204 | - | 7036 | 0.0000 |
| 06-long-log | 4 | placebo | fail | 202 | - | 7036 | 0.0000 |
| 06-long-log | 4 | skill | pass | 199 | - | 241 | 0.0000 |
| 06-long-log | 4 | none | fail | 176 | - | 7036 | 0.0000 |
| 06-long-log | 5 | placebo | fail | 211 | - | 7036 | 0.0000 |
| 06-long-log | 5 | skill | pass | 217 | - | 241 | 0.0000 |
| 06-long-log | 5 | none | fail | 215 | - | 7036 | 0.0000 |
| 07-max-cut | 1 | placebo | fail | 739 | - | 0 | 0.0000 |
| 07-max-cut | 1 | none | fail | 902 | - | 0 | 0.0000 |
| 07-max-cut | 1 | skill | pass | 872 | - | 96.57 | 0.0000 |
| 07-max-cut | 2 | none | fail | 822 | - | 0 | 0.0000 |
| 07-max-cut | 2 | skill | pass | 739 | - | 96.57 | 0.0000 |
| 07-max-cut | 2 | placebo | fail | 683 | - | 0 | 0.0000 |
| 07-max-cut | 3 | skill | pass | 771 | - | 96.57 | 0.0000 |
| 07-max-cut | 3 | none | fail | 803 | - | 0 | 0.0000 |
| 07-max-cut | 3 | placebo | fail | 781 | - | 0 | 0.0000 |
| 07-max-cut | 4 | none | fail | 761 | - | 0 | 0.0000 |
| 07-max-cut | 4 | placebo | fail | 758 | - | 0 | 0.0000 |
| 07-max-cut | 4 | skill | pass | 775 | - | 96.57 | 0.0000 |
| 07-max-cut | 5 | placebo | fail | 882 | - | 0 | 0.0000 |
| 07-max-cut | 5 | skill | pass | 774 | - | 96.57 | 0.0000 |
| 07-max-cut | 5 | none | fail | 840 | - | 0 | 0.0000 |
| 08-latency | 1 | placebo | fail | 315 | - | 6 | 0.0000 |
| 08-latency | 1 | skill | pass | 618 | - | 21 | 0.0000 |
| 08-latency | 1 | none | fail | 312 | - | 7 | 0.0000 |
| 08-latency | 2 | skill | pass | 542 | - | 20 | 0.0000 |
| 08-latency | 2 | none | fail | 290 | - | 6 | 0.0000 |
| 08-latency | 2 | placebo | fail | 320 | - | 7 | 0.0000 |
| 08-latency | 3 | none | fail | 267 | - | 8 | 0.0000 |
| 08-latency | 3 | placebo | fail | 324 | - | 8 | 0.0000 |
| 08-latency | 3 | skill | pass | 567 | - | 24 | 0.0000 |
| 08-latency | 4 | skill | pass | 508 | - | 20 | 0.0000 |
| 08-latency | 4 | none | fail | 358 | - | 9 | 0.0000 |
| 08-latency | 4 | placebo | fail | 323 | - | 8 | 0.0000 |
| 08-latency | 5 | skill | pass | 660 | - | 21 | 0.0000 |
| 08-latency | 5 | none | fail | 379 | - | 11 | 0.0000 |
| 08-latency | 5 | placebo | fail | 359 | - | 9 | 0.0000 |
| 09-opencode | 1 | skill | pass | 10537 | 19520 | 265 | 0.0000 |
| 09-opencode | 1 | none | pass | 9449 | 19540 | 198 | 0.0000 |
| 09-opencode | 1 | placebo | pass | 11784 | 19807 | 238 | 0.0000 |
| 09-opencode | 2 | none | pass | 9629 | 19771 | 290 | 0.0000 |
| 09-opencode | 2 | placebo | pass | 11107 | 19491 | 174 | 0.0000 |
| 09-opencode | 2 | skill | pass | 14882 | 19621 | 251 | 0.0000 |
| 09-opencode | 3 | placebo | pass | 12787 | 19531 | 200 | 0.0000 |
| 09-opencode | 3 | none | pass | 21811 | 19539 | 228 | 0.0000 |
| 09-opencode | 3 | skill | pass | 17148 | 19512 | 190 | 0.0000 |
| 09-opencode | 4 | skill | pass | 12711 | 19527 | 356 | 0.0000 |
| 09-opencode | 4 | placebo | pass | 15330 | 26270 | 250 | 0.0000 |
| 09-opencode | 4 | none | pass | 20535 | 19560 | 207 | 0.0000 |
| 09-opencode | 5 | skill | pass | 18378 | 19631 | 362 | 0.0000 |
| 09-opencode | 5 | placebo | pass | 15100 | 19565 | 265 | 0.0000 |
| 09-opencode | 5 | none | pass | 14604 | 19490 | 156 | 0.0000 |
| 10-max-cut-build | 1 | skill | pass | 852 | - | 95.1 | 0.0000 |
| 10-max-cut-build | 1 | none | fail | 825 | - | 0 | 0.0000 |
| 10-max-cut-build | 1 | placebo | fail | 816 | - | 0 | 0.0000 |
| 10-max-cut-build | 2 | placebo | fail | 827 | - | 0 | 0.0000 |
| 10-max-cut-build | 2 | none | fail | 899 | - | 0 | 0.0000 |
| 10-max-cut-build | 2 | skill | pass | 873 | - | 95.1 | 0.0000 |
| 10-max-cut-build | 3 | placebo | fail | 897 | - | 0 | 0.0000 |
| 10-max-cut-build | 3 | skill | pass | 831 | - | 95.1 | 0.0000 |
| 10-max-cut-build | 3 | none | fail | 836 | - | 0 | 0.0000 |
| 10-max-cut-build | 4 | skill | pass | 905 | - | 95.1 | 0.0000 |
| 10-max-cut-build | 4 | placebo | fail | 917 | - | 0 | 0.0000 |
| 10-max-cut-build | 4 | none | fail | 891 | - | 0 | 0.0000 |
| 10-max-cut-build | 5 | placebo | fail | 847 | - | 0 | 0.0000 |
| 10-max-cut-build | 5 | none | fail | 818 | - | 0 | 0.0000 |
| 10-max-cut-build | 5 | skill | pass | 813 | - | 95.1 | 0.0000 |
| 11-max-cut-service | 1 | placebo | fail | 910 | - | 0 | 0.0000 |
| 11-max-cut-service | 1 | skill | pass | 892 | - | 96.8 | 0.0000 |
| 11-max-cut-service | 1 | none | fail | 880 | - | 0 | 0.0000 |
| 11-max-cut-service | 2 | placebo | fail | 798 | - | 0 | 0.0000 |
| 11-max-cut-service | 2 | skill | pass | 751 | - | 96.8 | 0.0000 |
| 11-max-cut-service | 2 | none | fail | 839 | - | 0 | 0.0000 |
| 11-max-cut-service | 3 | skill | pass | 884 | - | 96.8 | 0.0000 |
| 11-max-cut-service | 3 | placebo | fail | 902 | - | 0 | 0.0000 |
| 11-max-cut-service | 3 | none | fail | 774 | - | 0 | 0.0000 |
| 11-max-cut-service | 4 | placebo | fail | 832 | - | 0 | 0.0000 |
| 11-max-cut-service | 4 | none | fail | 865 | - | 0 | 0.0000 |
| 11-max-cut-service | 4 | skill | pass | 776 | - | 96.8 | 0.0000 |
| 11-max-cut-service | 5 | none | fail | 885 | - | 0 | 0.0000 |
| 11-max-cut-service | 5 | placebo | fail | 716 | - | 0 | 0.0000 |
| 11-max-cut-service | 5 | skill | pass | 767 | - | 96.8 | 0.0000 |
| 12-latency-log | 1 | none | fail | 298 | - | 5 | 0.0000 |
| 12-latency-log | 1 | skill | pass | 336 | - | 14 | 0.0000 |
| 12-latency-log | 1 | placebo | fail | 398 | - | 11 | 0.0000 |
| 12-latency-log | 2 | skill | pass | 534 | - | 16 | 0.0000 |
| 12-latency-log | 2 | none | fail | 401 | - | 11 | 0.0000 |
| 12-latency-log | 2 | placebo | fail | 352 | - | 9 | 0.0000 |
| 12-latency-log | 3 | none | fail | 300 | - | 11 | 0.0000 |
| 12-latency-log | 3 | placebo | fail | 405 | - | 12 | 0.0000 |
| 12-latency-log | 3 | skill | pass | 578 | - | 18 | 0.0000 |
| 12-latency-log | 4 | none | fail | 389 | - | 9 | 0.0000 |
| 12-latency-log | 4 | skill | pass | 492 | - | 16 | 0.0000 |
| 12-latency-log | 4 | placebo | fail | 399 | - | 11 | 0.0000 |
| 12-latency-log | 5 | placebo | fail | 308 | - | 11 | 0.0000 |
| 12-latency-log | 5 | skill | pass | 534 | - | 17 | 0.0000 |
| 12-latency-log | 5 | none | fail | 345 | - | 9 | 0.0000 |
| 13-latency-git-log | 1 | none | fail | 349 | - | 9 | 0.0000 |
| 13-latency-git-log | 1 | placebo | fail | 371 | - | 9 | 0.0000 |
| 13-latency-git-log | 1 | skill | pass | 520 | - | 15 | 0.0000 |
| 13-latency-git-log | 2 | skill | pass | 525 | - | 17 | 0.0000 |
| 13-latency-git-log | 2 | none | fail | 344 | - | 10 | 0.0000 |
| 13-latency-git-log | 2 | placebo | fail | 424 | - | 9 | 0.0000 |
| 13-latency-git-log | 3 | placebo | fail | 364 | - | 9 | 0.0000 |
| 13-latency-git-log | 3 | skill | pass | 549 | - | 19 | 0.0000 |
| 13-latency-git-log | 3 | none | fail | 372 | - | 9 | 0.0000 |
| 13-latency-git-log | 4 | none | fail | 350 | - | 8 | 0.0000 |
| 13-latency-git-log | 4 | skill | pass | 539 | - | 17 | 0.0000 |
| 13-latency-git-log | 4 | placebo | fail | 301 | - | 8 | 0.0000 |
| 13-latency-git-log | 5 | placebo | fail | 337 | - | 10 | 0.0000 |
| 13-latency-git-log | 5 | none | fail | 287 | - | 5 | 0.0000 |
| 13-latency-git-log | 5 | skill | pass | 549 | - | 18 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| rtk-output-90 | supported | 1 | >= 1 (tol 0) | n=15 | "up to 90% less command output" |
| rtk-compress | not_supported | 0.666667 | >= 1 (tol 0) | n=15 | "Test runs, diffs, logs and builds are compressed before your agent reads them." |
| rtk-every-filter-20 | not_supported | 0.666667 | >= 1 (tol 0) | n=30 | "every filter has to cut at least 20% to ship" |
| rtk-100-25ms-noconfig | supported | 1 | >= 1 (tol 0) | n=15 | "100+ commands, under 25 ms per command, no config" |
| rtk-opencode-plugin | inconclusive | 6.55 | > 0 (tol 0) | n=5 | "The hook rewrites shell commands." |
| rtk-honest-note | untestable | - | untestable here | n=- | "a 90% cut in command output is not a 90% cut in cost" |
| rtk-token-cost-api | untestable | - | untestable here | n=- | "RTK Pro, token counts are estimated as bytes / 4, and per-agent token and cost accounting (rtk gain, cc-econom" |

- **rtk-compress** (not_supported): Measured 0.666667 compared with expected >= 1 (tolerance 0).
- **rtk-every-filter-20** (not_supported): Measured 0.666667 compared with expected >= 1 (tolerance 0).
- **rtk-opencode-plugin** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3); 95% interval [-36.0%, 1948.0%] crosses zero. Measured 6.55 compared with expected > 0.
- **rtk-honest-note** (untestable): A caveat about how to read output savings, not a measurable product claim. The test reports output bytes only and records local cost 0.
- **rtk-token-cost-api** (untestable): Token and cost API paths need paid Anthropic/Claude Code sessions, pipelines, and the BUSL rtk-proxy daemon. This benchmark never calls a paid API and never downloads the BUSL binary.

## Verify

```bash
node dist/cli.js verify results/rtk-command.json
```

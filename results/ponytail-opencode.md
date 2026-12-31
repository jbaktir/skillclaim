# skillclaim result: ponytail (opencode)

Source: https://github.com/DietrichGebert/ponytail @ `c01848810e995f356b91dfcf5d1d24fa8c5dda67` (MIT)

## Environment

- Date: 2026-12-31T20:29:14.693Z
- Skill: ponytail, SKILL.md sha256 `9badd22a32e19cb884e46dfa8d3aae82bb81dfa5484105b8b4f0262df823a509`, commit `c01848810e995f356b91dfcf5d1d24fa8c5dda67`
- Agent: opencode (opencode opencode v2.6.4 (run --format json --auto)), model: local/qwen4, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 1 run(s) per arm per task, arms: skill, placebo, none, seed 42, 2 task(s), 2 pairs
- Reproduce: `VLLM_API_KEY=<local endpoint key> node dist/cli.js benchmark ponytail --out results --cache .skillclaim-cache`

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-slugify | 1 | 1/1 | 1/1 | 1/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| 02-review | 1 | 1/1 | 1/1 | 1/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| ALL | 2 | 2/2 | 2/2 | 2/2 | 0.0% | 0.0% | [-65.8%, 65.8%] |

Placebo control: an empty skill folder (no SKILL.md, no scripts) ran with the same prompt and tasks. Placebo pass rate 100.0% (2/2); skill vs placebo diff 0.0% [-65.8%, 65.8%], interval including zero.

Harness verdict (pass-rate lift with skill vs without): no clear pass-rate difference. The 95% interval for the pass-rate difference includes zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 12953 | 13223 | +270 |
| Tokens in | 32193 | 31105 | -1088 |
| Tokens out | 1274 | 1215 | -59 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-slugify | 1 | none | pass | 14021 | 44168 | 1098 | 0.0000 |
| 01-slugify | 1 | skill | pass | 14979 | 41585 | 1163 | 0.0000 |
| 01-slugify | 1 | placebo | pass | 13256 | 41801 | 552 | 0.0000 |
| 02-review | 1 | skill | pass | 11466 | 20624 | 1267 | 0.0000 |
| 02-review | 1 | placebo | pass | 11273 | 20446 | 1372 | 0.0000 |
| 02-review | 1 | none | pass | 11885 | 20217 | 1450 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | Quote |
| --- | --- | --- | --- | --- |
| ponytail-published-numbers | untestable | - | untestable here | "Lines of code -53% [-63..-41]; Output tokens -45% [-54..-35]; Cost -26% [-36..-16]; 98% of risky logic ships w" |
| ponytail-tests-ship | not_supported | 0 | >= 1 (tol 0) | "new non-trivial logic (a branch, a loop, a parser, money or security, or a whole new script or app) leaves one" |
| ponytail-review-recall | not_supported | 0 | >= 1 (tol 0) | "100% of planted problems found, no skill 87%" |

- **ponytail-published-numbers** (untestable): Measured on Opus 5.5 in Claude Code 2.1.288, 39 tasks x 5 runs with a paid API and hidden checks. Not reproducible here: the local model is qwen4, the agent is opencode 2.6.4, and no paid API is used. This benchmark reports its own 2-task numbers in results/summary.md.
- **ponytail-tests-ship** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **ponytail-review-recall** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).

## Verify

```bash
node dist/cli.js verify results/ponytail-opencode.json
```

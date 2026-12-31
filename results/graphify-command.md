# skillclaim result: graphify (command)

Source: https://github.com/Graphify-Labs/graphify @ `ceb04c798b4043608bfa890b1eb2483cd0abc16f` (Apache-2.0)

## Environment

- Date: 2026-12-31T20:22:05.968Z
- Skill: graphify, SKILL.md sha256 `1f6ebb5c412624a19b7447bed0c9d2ee4f29a104be307cb90819c8ffcc2bf902`, commit `ceb04c798b4043608bfa890b1eb2483cd0abc16f`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/graphify/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 1 run(s) per arm per task, arms: skill, placebo, none, seed 42, 4 task(s), 4 pairs
- Reproduce: `pip install graphifyy==0.9.139 && node dist/cli.js benchmark graphify --out results --cache .skillclaim-cache`

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-build-twice | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 02-no-keys | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 03-edge-tags | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 04-recall | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| ALL | 4 | 0/4 | 0/4 | 4/4 | +100.0% | +100.0% | [30.7%, 100.0%] |

Placebo control: an empty skill folder (no SKILL.md, no scripts) ran with the same prompt and tasks. Placebo pass rate 0.0% (0/4); skill vs placebo diff +100.0% [30.7%, 100.0%], interval above zero.

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 85 | 968 | +883 |
| Tokens in | n/a | n/a | n/a |
| Tokens out | 0 | 1818 | +1818 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-build-twice | 1 | none | fail | 83 | - | 0 | 0.0000 |
| 01-build-twice | 1 | skill | pass | 1024 | - | 6235 | 0.0000 |
| 01-build-twice | 1 | placebo | fail | 80 | - | 0 | 0.0000 |
| 02-no-keys | 1 | skill | pass | 495 | - | 14 | 0.0000 |
| 02-no-keys | 1 | placebo | fail | 88 | - | 0 | 0.0000 |
| 02-no-keys | 1 | none | fail | 73 | - | 0 | 0.0000 |
| 03-edge-tags | 1 | none | fail | 81 | - | 0 | 0.0000 |
| 03-edge-tags | 1 | placebo | fail | 54 | - | 0 | 0.0000 |
| 03-edge-tags | 1 | skill | pass | 591 | - | 21 | 0.0000 |
| 04-recall | 1 | none | fail | 104 | - | 0 | 0.0000 |
| 04-recall | 1 | placebo | fail | 100 | - | 0 | 0.0000 |
| 04-recall | 1 | skill | pass | 1762 | - | 1000 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | Quote |
| --- | --- | --- | --- | --- |
| graphify-local-ast | supported | 1 | >= 1 (tol 0) | "Code is parsed with tree-sitter AST: deterministic, no LLM, nothing leaves your machine." |
| graphify-zero-llm-credits | supported | 1 | >= 1 (tol 0) | "Graph build \| LLM credits \| **0**" |
| graphify-edges-tagged | supported | 1 | >= 1 (tol 0) | "Every edge is explained. Each connection is tagged EXTRACTED (explicit in the source) or INFERRED (resolved by" |
| graphify-query-not-grep | supported | 1 | >= 1 (tol 0) | "query instead of grepping" |
| graphify-published-benchmarks | untestable | - | untestable here | "recall@10 0.497" |

- **graphify-published-benchmarks** (untestable): Not reproducible from the repo here: LOCOMO (locomo10.json, n=300) is not redistributed, the ERPNext result uses a 1M-LOC repo and a coding agent, and scoring uses a Kimi K2.6 judge (paid model). The benchmark documents the expected local layout only. Task 04 reports our own small-fixture recall instead.

## Verify

```bash
node dist/cli.js verify results/graphify-command.json
```

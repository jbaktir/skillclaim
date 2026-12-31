# skillclaim result: dcp (command)

Source: https://github.com/Tarquinen/opencode-dynamic-context-pruning @ `4ceee97d8ad7dc1b776f13128a9e9a5fdd8d0d0a` (AGPL-3.0-or-later (not vendored; npm package @tarquinen/opencode-dcp@3.2.2 installed at run time))

## Environment

- Date: 2026-12-31T20:48:32.208Z
- Skill: dcp, SKILL.md sha256 `ec01dcc78dcd11d274975e06d1571025917ad07c61fc1fb5f9a064fd5092d464`, commit `4ceee97d8ad7dc1b776f13128a9e9a5fdd8d0d0a`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/dcp/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 1 run(s) per arm per task, arms: skill, placebo, none, seed 42, 3 task(s), 3 pairs
- Reproduce: `VLLM_API_KEY=<local endpoint key> node dist/cli.js benchmark dcp --out results --cache .skillclaim-cache`
- Plugin loaded (skill arm): 100.0% (3/3 loaded, 0 unknown)
- Prompt leak check: 3/3 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `bcd24e4fcf3bae2d7d06799adf62c88b6a31d2afbcf959432c849911a746c51f` (benchmarks/dcp/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-dedup | 1 | 0/1 | 0/1 | 0/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| 02-purge-error | 1 | 0/1 | 0/1 | 0/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| 03-history | 1 | 1/1 | 1/1 | 1/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| ALL | 3 | 1/3 | 1/3 | 1/3 | 0.0% | 0.0% | [-18.7%, 18.7%] |

Placebo control: same harness and prompt without the tool or plugin ran with the same prompt and tasks. Placebo pass rate 33.3% (1/3); skill vs placebo diff 0.0% [-18.7%, 18.7%], interval including zero.

Harness verdict (pass-rate lift with skill vs without): no clear pass-rate difference. The 95% interval for the pass-rate difference includes zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 8393 | 28930 | +20537 |
| Tokens in | 17489 | 38803 | +21314 |
| Tokens out | 198 | 575 | +377 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-dedup | 1 | none | fail | 8472 | 19527 | 104 | 0.0000 |
| 01-dedup | 1 | skill | fail | 32307 | 42148 | 1057 | 0.0000 |
| 01-dedup | 1 | placebo | fail | 9503 | 26226 | 157 | 0.0000 |
| 02-purge-error | 1 | skill | fail | 29702 | 50153 | 509 | 0.0000 |
| 02-purge-error | 1 | placebo | fail | 14085 | 41328 | 558 | 0.0000 |
| 02-purge-error | 1 | none | fail | 8241 | 13337 | 336 | 0.0000 |
| 03-history | 1 | none | pass | 8467 | 19604 | 153 | 0.0000 |
| 03-history | 1 | placebo | pass | 8350 | 19610 | 97 | 0.0000 |
| 03-history | 1 | skill | pass | 24782 | 24108 | 158 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| dcp-dedup | not_supported | 0 | >= 1 (tol 0) | n=3 | "Identifies repeated tool calls (same tool, same arguments) and keeps only the most recent output." |
| dcp-placeholders | not_supported | 0 | >= 1 (tol 0) | n=3 | "DCP replaces pruned content with placeholders before sending requests to your LLM." |
| dcp-purge-errors | not_supported | 0 | >= 1 (tol 0) | n=3 | "Prunes inputs from errored tool calls after a configurable number of turns. Error messages are preserved; only" |
| dcp-history-unchanged | supported | 1 | >= 1 (tol 0) | n=3 | "Your session history is never modified" |
| dcp-token-savings | untestable | - | untestable here | n=- | "Automatically reduces token usage in OpenCode by managing conversation context." |

- **dcp-dedup** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **dcp-placeholders** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **dcp-purge-errors** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **dcp-token-savings** (untestable): Needs a session long enough to trigger the compress tool and nudges (defaults 50k/100k tokens), which the 16k local model context cannot reach. Prompt tokens are recorded for these short runs, but they do not test the compression savings claim.

## Verify

```bash
node dist/cli.js verify results/dcp-command.json
```

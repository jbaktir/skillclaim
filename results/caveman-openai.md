# skillclaim result: caveman (openai)

Source: https://github.com/JuliusBrussee/caveman @ `95227c7c981aa64e97c2398cb3d704e2612fe4b7` (Apache-2.0)

## Environment

- Date: 2026-12-31T19:13:45.081Z
- Skill: caveman, SKILL.md sha256 `415d43518f2b1a9498c15a445d4657117b129ee5e81b19454ce348439cc6672b`, commit `95227c7c981aa64e97c2398cb3d704e2612fe4b7`
- Agent: openai (openai-compat/1 (single-turn, temperature 0)), model: qwen4, temperature: 0
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 1 run(s) per arm per task, seed 42, 2 task(s), 2 pairs
- Reproduce: `node dist/cli.js benchmark caveman`

## Pass rate

| Task | Pairs | Pass without | Pass with | Diff | 95% CI |
| --- | ---: | ---: | ---: | ---: | --- |
| 01-explain-failure | 1 | 0/1 | 0/1 | 0.0% | [-79.3%, 79.3%] |
| 02-fix-sql | 1 | 0/1 | 0/1 | 0.0% | [-79.3%, 79.3%] |
| ALL | 2 | 0/2 | 0/2 | 0.0% | [-65.8%, 65.8%] |

**No run completed.** Every agent call failed (fetch failed), so the harness verdict above compares zero passes with zero passes and says nothing about the claim. The claims are reported as untestable.

Harness verdict (pass-rate lift with skill vs without): no clear pass-rate difference. The 95% interval for the pass-rate difference includes zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 1 | 12 | +11 |
| Tokens in | n/a | n/a | n/a |
| Tokens out | n/a | n/a | n/a |
| Cost (USD) | n/a | n/a | n/a |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-explain-failure | 1 | with | fail | 22 | - | - | - |
| 01-explain-failure | 1 | without | fail | 1 | - | - | - |
| 02-fix-sql | 1 | without | fail | 1 | - | - | - |
| 02-fix-sql | 1 | with | fail | 1 | - | - | - |

## Claim verdicts

| Claim | Verdict | Measured | Expected | Quote |
| --- | --- | --- | --- | --- |
| caveman-say-less | untestable | - | >= 3 (tol 0) | "Caveman make your AI agent say less and read less. Code stay exact. Brain still big." |
| caveman-payload-verbatim | untestable | - | >= 1 (tol 0) | "Code, commands, paths, and error messages untouched, character for character" |
| caveman-concise-baseline | untestable | - | untestable here | "3% shorter than "Answer concisely." (ultracave 35%), n=10" |
| caveman-cheaper-sessions | untestable | - | untestable here | "42.9% cheaper whole Claude Code sessions" |
| caveman-read-less-sessions | untestable | - | untestable here | "Read less: 42.9% cheaper sessions" |
| caveman-blocks-tokens | untestable | - | untestable here | "397 → 76 tokens for one test run" |
| caveman-adobe-cost | untestable | - | untestable here | "1.4 to 2.4× cheaper with caveman-style output" |

- **caveman-say-less** (untestable): No with-skill run completed, so the claim was not tested: fetch failed
- **caveman-payload-verbatim** (untestable): No with-skill run completed, so the claim was not tested: fetch failed
- **caveman-concise-baseline** (untestable): Untestable here: the claim is measured against a third arm ('Answer concisely.'), and skillclaim pairs only with-skill against without-skill. It also needs a live model; the local endpoint is down.
- **caveman-cheaper-sessions** (untestable): Untestable here: it measures wrapped Claude Code sessions with the caveman proxy on Sonnet 5.5 at paid API prices with prompt-cache billing. Free local resources cannot reproduce the model, the proxy, or the billing.
- **caveman-read-less-sessions** (untestable): Untestable here: the trim-2 / old-rocks proxy sits between Claude Code and the paid Anthropic API. It is not part of the /caveman skill, and it cannot run without a paid model and a coding agent login.
- **caveman-blocks-tokens** (untestable): Untestable here: Blocks is a caveman CLI proxy feature for shell commands, not part of the /caveman skill. It needs the caveman CLI installed and a coding agent session.
- **caveman-adobe-cost** (untestable): Untestable here: this is a third-party paper's result across eight commercial models and five datasets. Neither the runner nor the datasets are in this repo, and it needs paid models.

## Verify

```bash
node dist/cli.js verify results/caveman-openai.json
```

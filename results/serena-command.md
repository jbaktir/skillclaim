# skillclaim result: serena (command)

Source: https://github.com/oraios/serena @ `8fbaa08f2eb668316f7e9261fb595fe8f255561e` (GPL-3.0-or-later (Serena app; SolidLSP MIT); not vendored)

## Environment

- Date: 2026-12-31T21:11:44.029Z
- Skill: serena, SKILL.md sha256 `47f4105dd3c6a9eb84896bb50fb0d51189c27e2c3cb6e0ea0ff2e3c1916a3c00`, commit `8fbaa08f2eb668316f7e9261fb595fe8f255561e`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/serena/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 1 run(s) per arm per task, arms: skill, placebo, none, seed 42, 3 task(s), 3 pairs
- Reproduce: `uv tool install -p 3.13 'git+https://github.com/oraios/serena@8fbaa08f2eb668316f7e9261fb595fe8f255561e' && VLLM_API_KEY=<key> node dist/cli.js benchmark serena --out results --cache .skillclaim-cache`
- Trigger rate (skill arm): 100.0% (3/3 triggered, 0 unknown)
- Prompt leak check: 3/3 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `db5cc83dd2860cd8a6f1b9d4a4d4f19330df8ce5fed3ff5e8ce1ba3c4dbbed30` (benchmarks/serena/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-symbol-lookup | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| 02-rename | 1 | 0/1 | 0/1 | 0/1 | 0.0% | 0.0% | [-79.3%, 79.3%] |
| 03-languages | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [-12.2%, 100.0%] |
| ALL | 3 | 0/3 | 0/3 | 2/3 | +66.7% | +66.7% | [-5.9%, 93.9%] |

Placebo control: an empty skill folder (no SKILL.md, no scripts) ran with the same prompt and tasks. Placebo pass rate 0.0% (0/3); skill vs placebo diff +66.7% [-5.9%, 93.9%], interval including zero.

Harness verdict (pass-rate lift with skill vs without): no clear pass-rate difference. The 95% interval for the pass-rate difference includes zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 17349 | 60824 | +43475 |
| Tokens in | 43821 | 118043 | +74222 |
| Tokens out | 1235 | 2815 | +1580 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-symbol-lookup | 1 | none | fail | 15758 | 34149 | 952 | 0.0000 |
| 01-symbol-lookup | 1 | skill | pass | 45483 | 92150 | 1405 | 0.0000 |
| 01-symbol-lookup | 1 | placebo | fail | 21905 | 52799 | 1207 | 0.0000 |
| 02-rename | 1 | skill | fail | 136920 | 261978 | 7041 | 0.0000 |
| 02-rename | 1 | placebo | fail | 35540 | 97524 | 3106 | 0.0000 |
| 02-rename | 1 | none | fail | 36237 | 97313 | 2753 | 0.0000 |
| 03-languages | 1 | none | fail | 53 | 0 | 0 | 0.0000 |
| 03-languages | 1 | placebo | fail | 53 | 0 | 0 | 0.0000 |
| 03-languages | 1 | skill | pass | 69 | 0 | 0 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | Quote |
| --- | --- | --- | --- | --- |
| serena-symbol-lookup | supported | 1 | >= 1 (tol 0) | "semantic code retrieval, editing, refactoring and debugging tools that are akin to an IDE's capabilities, oper" |
| serena-rename | not_supported | 0 | >= 1 (tol 0) | "rename \| yes (only symbols)" |
| serena-token-efficient | not_supported | -169.38 | > 0 (tol 0) | "Serena's symbolic editing tools are less error-prone and much more token-efficient than typical alternatives." |
| serena-40-languages | supported | 1 | >= 1 (tol 0) | "we provide **support for over 40 programming languages**" |
| serena-jetbrains | untestable | - | untestable here | "Exclusive to the JetBrains plugin, Serena supports a highly general debugging tool, which allows an agent to s" |

- **serena-rename** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **serena-token-efficient** (not_supported): Measured -169.38 compared with expected > 0 (tolerance 0).
- **serena-jetbrains** (untestable): JetBrains backend only (paid plugin and IDE). This benchmark runs the free language-server (LSP) backend on the command line; move, inline, propagate deletions and interactive debugging are JetBrains features and stay untestable here.

## Verify

```bash
node dist/cli.js verify results/serena-command.json
```

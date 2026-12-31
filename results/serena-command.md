# skillclaim result: serena (command)

Source: https://github.com/oraios/serena @ `8fbaa08f2eb668316f7e9261fb595fe8f255561e` (GPL-3.0-or-later (Serena app; SolidLSP MIT); not vendored)

## Environment

- Date: 2026-12-31T22:03:26.596Z
- Skill: serena, SKILL.md sha256 `47f4105dd3c6a9eb84896bb50fb0d51189c27e2c3cb6e0ea0ff2e3c1916a3c00`, commit `8fbaa08f2eb668316f7e9261fb595fe8f255561e`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/serena/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 1 run(s) per arm per task, arms: skill, placebo, none, seed 42, 3 task(s), 3 pairs
- Reproduce: `uv tool install -p 3.13 'git+https://github.com/oraios/serena@8fbaa08f2eb668316f7e9261fb595fe8f255561e' && VLLM_API_KEY=<key> node dist/cli.js benchmark serena --out results --cache .skillclaim-cache`
- Trigger rate (skill arm): 100.0% (3/3 triggered, 0 unknown)
- Prompt tokens (instruction words per arm): skill 0, placebo 0, none 0
- Prompt leak check: 3/3 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `55f4441ecd169ae6b3f68460cb9a1edfad8d67d7d1c8ae250c1bdb1379e0a347` (benchmarks/serena/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-symbol-lookup | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 02-rename | 1 | 0/1 | 0/1 | 0/1 | 0.0% | 0.0% | [0.0%, 0.0%] |
| 03-languages | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% | [100.0%, 100.0%] |
| ALL | 3 | 0/3 | 0/3 | 2/3 | +66.7% | +66.7% | [0.0%, 100.0%] |

Placebo control: same harness and prompt without the tool or plugin ran with the same prompt and tasks. Placebo pass rate 0.0% (0/3); skill vs placebo diff +66.7% [0.0%, 100.0%], interval including zero.

Harness verdict (pass-rate lift with skill vs without): no clear pass-rate difference. The 95% interval for the pass-rate difference includes zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 22727 | 64886 | +42159 |
| Tokens in | 35328 | 93144 | +57816 |
| Tokens out | 1541 | 1131 | -409 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-symbol-lookup | 1 | none | fail | 37566 | 48466 | 1390 | 0.0000 |
| 01-symbol-lookup | 1 | skill | pass | 73339 | 125479 | 998 | 0.0000 |
| 01-symbol-lookup | 1 | placebo | fail | 27954 | 30357 | 584 | 0.0000 |
| 02-rename | 1 | skill | fail | 121179 | 153952 | 2396 | 0.0000 |
| 02-rename | 1 | placebo | fail | 36556 | 65625 | 2145 | 0.0000 |
| 02-rename | 1 | none | fail | 30565 | 57517 | 3232 | 0.0000 |
| 03-languages | 1 | none | fail | 50 | 0 | 0 | 0.0000 |
| 03-languages | 1 | placebo | fail | 38 | 0 | 0 | 0.0000 |
| 03-languages | 1 | skill | pass | 139 | 0 | 0 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| serena-symbol-lookup | inconclusive | 1 | >= 1 (tol 0) | n=1 | "semantic code retrieval, editing, refactoring and debugging tools that are akin to an IDE's capabilities, oper" |
| serena-rename | untestable | - | >= 1 (tol 0) | n=0 | "rename \| yes (only symbols)" |
| serena-token-efficient | untestable | - | > 0 (tol 0) | n=0 | "Serena's symbolic editing tools are less error-prone and much more token-efficient than typical alternatives." |
| serena-40-languages | inconclusive | 1 | >= 1 (tol 0) | n=1 | "we provide **support for over 40 programming languages**" |
| serena-jetbrains | untestable | - | untestable here | n=- | "Exclusive to the JetBrains plugin, Serena supports a highly general debugging tool, which allows an agent to s" |

- **serena-symbol-lookup** (inconclusive): Inconclusive: n=1 (<6); 1 task(s) (<3). Measured 1 compared with expected >= 1.
- **serena-rename** (untestable): Run error in 1 of 1 skill run(s): step budget exceeded: more than 16 tool steps; run stopped
- **serena-token-efficient** (untestable): Run error in 1 of 3 skill run(s): step budget exceeded: more than 16 tool steps; run stopped
- **serena-40-languages** (inconclusive): Inconclusive: n=1 (<6); 1 task(s) (<3). Measured 1 compared with expected >= 1.
- **serena-jetbrains** (untestable): JetBrains backend only (paid plugin and IDE). This benchmark runs the free language-server (LSP) backend on the command line; move, inline, propagate deletions and interactive debugging are JetBrains features and stay untestable here.

## Verify

```bash
node dist/cli.js verify results/serena-command.json
```

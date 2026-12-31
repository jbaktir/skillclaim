# skillclaim result: serena (command)

Source: https://github.com/oraios/serena @ `8fbaa08f2eb668316f7e9261fb595fe8f255561e` (GPL-3.0-or-later (Serena app; SolidLSP MIT); not vendored)

## Environment

- Date: 2026-12-31T23:05:29.334Z
- Skill: serena, SKILL.md sha256 `47f4105dd3c6a9eb84896bb50fb0d51189c27e2c3cb6e0ea0ff2e3c1916a3c00`, commit `8fbaa08f2eb668316f7e9261fb595fe8f255561e`
- Agent: command (command: node /home/joe/PROJECTS/skillclaim/benchmarks/serena/agent.mjs), model: n/a, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 5 run(s) per arm per task, arms: skill, placebo, none, seed 42, 7 task(s), 35 pairs
- Reproduce: `uv tool install -p 3.13 'git+https://github.com/oraios/serena@8fbaa08f2eb668316f7e9261fb595fe8f255561e' && VLLM_API_KEY=<key> node dist/cli.js benchmark serena --out results --cache .skillclaim-cache`
- Trigger rate (skill arm): 100.0% (35/35 triggered, 0 unknown)
- Prompt tokens (cl100k instruction tokens per arm): skill 0, placebo 0, none 0
- Prompt leak check: 7/7 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `e9eb67cc2c96e37d001b8c6e2bb850ce226b4df5ace334753a29df4ae0a9c2f9` (benchmarks/serena/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-symbol-lookup | 5 | 0/5 | 0/5 | 4/5 | +80.0% | +80.0% | [40.0%, 100.0%] |
| 02-rename | 5 | 0/5 | 0/5 | 2/5 | +40.0% | +40.0% | [0.0%, 80.0%] |
| 03-languages | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 04-lookup-billing | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 05-lookup-shipping | 5 | 0/5 | 0/5 | 4/5 | +80.0% | +80.0% | [40.0%, 100.0%] |
| 14-languages-common | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| 15-languages-obscure | 5 | 0/5 | 0/5 | 5/5 | +100.0% | +100.0% | [100.0%, 100.0%] |
| ALL | 35 | 0/35 | 0/35 | 30/35 | +85.7% | +85.7% | [74.3%, 97.1%] |

Placebo control: same harness and prompt without the tool or plugin ran with the same prompt and tasks. Placebo pass rate 0.0% (0/35); skill vs placebo diff +85.7% [74.3%, 97.1%], interval above zero.

Harness verdict (pass-rate lift with skill vs without): helped. The 95% interval for the pass-rate difference is above zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 11589 | 38391 | +26801 |
| Tokens in | 20457 | 63004 | +42547 |
| Tokens out | 534 | 1000 | +466 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-symbol-lookup | 1 | none | fail | 23146 | 33973 | 699 | 0.0000 |
| 01-symbol-lookup | 1 | skill | pass | 50665 | 99076 | 989 | 0.0000 |
| 01-symbol-lookup | 1 | placebo | fail | 17609 | 20518 | 621 | 0.0000 |
| 01-symbol-lookup | 2 | skill | pass | 57652 | 77796 | 878 | 0.0000 |
| 01-symbol-lookup | 2 | placebo | fail | 16834 | 26626 | 546 | 0.0000 |
| 01-symbol-lookup | 2 | none | fail | 21492 | 41412 | 819 | 0.0000 |
| 01-symbol-lookup | 3 | none | fail | 20991 | 26464 | 439 | 0.0000 |
| 01-symbol-lookup | 3 | placebo | fail | 19297 | 34330 | 697 | 0.0000 |
| 01-symbol-lookup | 3 | skill | pass | 84287 | 126842 | 3914 | 0.0000 |
| 01-symbol-lookup | 4 | none | fail | 16370 | 27628 | 835 | 0.0000 |
| 01-symbol-lookup | 4 | placebo | fail | 15594 | 26849 | 578 | 0.0000 |
| 01-symbol-lookup | 4 | skill | fail | 113957 | 174544 | 3153 | 0.0000 |
| 01-symbol-lookup | 5 | placebo | fail | 21582 | 35186 | 752 | 0.0000 |
| 01-symbol-lookup | 5 | skill | pass | 37134 | 64897 | 547 | 0.0000 |
| 01-symbol-lookup | 5 | none | fail | 13338 | 27024 | 533 | 0.0000 |
| 02-rename | 1 | none | fail | 32445 | 64583 | 2012 | 0.0000 |
| 02-rename | 1 | placebo | fail | 60673 | 106009 | 3214 | 0.0000 |
| 02-rename | 1 | skill | pass | 71469 | 133916 | 1463 | 0.0000 |
| 02-rename | 2 | placebo | fail | 38964 | 84150 | 2001 | 0.0000 |
| 02-rename | 2 | skill | pass | 61915 | 119874 | 829 | 0.0000 |
| 02-rename | 2 | none | fail | 31684 | 49142 | 2160 | 0.0000 |
| 02-rename | 3 | none | fail | 36197 | 65286 | 1875 | 0.0000 |
| 02-rename | 3 | placebo | fail | 81662 | 127037 | 3251 | 0.0000 |
| 02-rename | 3 | skill | fail | 104546 | 152955 | 3465 | 0.0000 |
| 02-rename | 4 | skill | fail | 82467 | 114595 | 3421 | 0.0000 |
| 02-rename | 4 | placebo | fail | 39783 | 58137 | 3304 | 0.0000 |
| 02-rename | 4 | none | fail | 24250 | 44171 | 834 | 0.0000 |
| 02-rename | 5 | placebo | fail | 80450 | 124732 | 4845 | 0.0000 |
| 02-rename | 5 | none | fail | 44505 | 85463 | 2463 | 0.0000 |
| 02-rename | 5 | skill | fail | 135578 | 162000 | 3050 | 0.0000 |
| 03-languages | 1 | placebo | fail | 48 | 0 | 0 | 0.0000 |
| 03-languages | 1 | skill | pass | 56 | 0 | 0 | 0.0000 |
| 03-languages | 1 | none | fail | 49 | 0 | 0 | 0.0000 |
| 03-languages | 2 | none | fail | 44 | 0 | 0 | 0.0000 |
| 03-languages | 2 | skill | pass | 53 | 0 | 0 | 0.0000 |
| 03-languages | 2 | placebo | fail | 44 | 0 | 0 | 0.0000 |
| 03-languages | 3 | placebo | fail | 46 | 0 | 0 | 0.0000 |
| 03-languages | 3 | none | fail | 73 | 0 | 0 | 0.0000 |
| 03-languages | 3 | skill | pass | 82 | 0 | 0 | 0.0000 |
| 03-languages | 4 | none | fail | 59 | 0 | 0 | 0.0000 |
| 03-languages | 4 | placebo | fail | 83 | 0 | 0 | 0.0000 |
| 03-languages | 4 | skill | pass | 85 | 0 | 0 | 0.0000 |
| 03-languages | 5 | none | fail | 81 | 0 | 0 | 0.0000 |
| 03-languages | 5 | skill | pass | 79 | 0 | 0 | 0.0000 |
| 03-languages | 5 | placebo | fail | 71 | 0 | 0 | 0.0000 |
| 04-lookup-billing | 1 | none | fail | 19083 | 26933 | 588 | 0.0000 |
| 04-lookup-billing | 1 | placebo | fail | 23302 | 47865 | 1098 | 0.0000 |
| 04-lookup-billing | 1 | skill | pass | 61903 | 98364 | 1463 | 0.0000 |
| 04-lookup-billing | 2 | skill | pass | 38077 | 58713 | 764 | 0.0000 |
| 04-lookup-billing | 2 | none | fail | 15461 | 26820 | 439 | 0.0000 |
| 04-lookup-billing | 2 | placebo | fail | 13617 | 20225 | 469 | 0.0000 |
| 04-lookup-billing | 3 | placebo | fail | 18440 | 35124 | 941 | 0.0000 |
| 04-lookup-billing | 3 | none | fail | 14487 | 27044 | 640 | 0.0000 |
| 04-lookup-billing | 3 | skill | pass | 40065 | 65113 | 997 | 0.0000 |
| 04-lookup-billing | 4 | placebo | fail | 117225 | 155483 | 7092 | 0.0000 |
| 04-lookup-billing | 4 | none | fail | 15161 | 27879 | 635 | 0.0000 |
| 04-lookup-billing | 4 | skill | pass | 30359 | 63868 | 652 | 0.0000 |
| 04-lookup-billing | 5 | skill | pass | 42472 | 78875 | 735 | 0.0000 |
| 04-lookup-billing | 5 | none | fail | 12322 | 13592 | 774 | 0.0000 |
| 04-lookup-billing | 5 | placebo | fail | 90000 | 151021 | 4249 | 0.0000 |
| 05-lookup-shipping | 1 | none | fail | 17269 | 33804 | 727 | 0.0000 |
| 05-lookup-shipping | 1 | placebo | fail | 26743 | 41070 | 711 | 0.0000 |
| 05-lookup-shipping | 1 | skill | fail | 70457 | 112164 | 2215 | 0.0000 |
| 05-lookup-shipping | 2 | placebo | fail | 16155 | 27243 | 651 | 0.0000 |
| 05-lookup-shipping | 2 | none | fail | 17608 | 27691 | 695 | 0.0000 |
| 05-lookup-shipping | 2 | skill | pass | 47909 | 90972 | 985 | 0.0000 |
| 05-lookup-shipping | 3 | skill | pass | 82356 | 166467 | 2276 | 0.0000 |
| 05-lookup-shipping | 3 | placebo | fail | 10933 | 27661 | 896 | 0.0000 |
| 05-lookup-shipping | 3 | none | fail | 8878 | 20281 | 556 | 0.0000 |
| 05-lookup-shipping | 4 | none | fail | 11426 | 26863 | 614 | 0.0000 |
| 05-lookup-shipping | 4 | skill | pass | 50023 | 103062 | 1322 | 0.0000 |
| 05-lookup-shipping | 4 | placebo | fail | 13010 | 34704 | 771 | 0.0000 |
| 05-lookup-shipping | 5 | placebo | fail | 11012 | 26763 | 533 | 0.0000 |
| 05-lookup-shipping | 5 | none | fail | 8402 | 19954 | 355 | 0.0000 |
| 05-lookup-shipping | 5 | skill | pass | 79265 | 141063 | 1880 | 0.0000 |
| 14-languages-common | 1 | none | fail | 78 | 0 | 0 | 0.0000 |
| 14-languages-common | 1 | placebo | fail | 41 | 0 | 0 | 0.0000 |
| 14-languages-common | 1 | skill | pass | 97 | 0 | 0 | 0.0000 |
| 14-languages-common | 2 | skill | pass | 89 | 0 | 0 | 0.0000 |
| 14-languages-common | 2 | placebo | fail | 79 | 0 | 0 | 0.0000 |
| 14-languages-common | 2 | none | fail | 90 | 0 | 0 | 0.0000 |
| 14-languages-common | 3 | placebo | fail | 61 | 0 | 0 | 0.0000 |
| 14-languages-common | 3 | skill | pass | 72 | 0 | 0 | 0.0000 |
| 14-languages-common | 3 | none | fail | 91 | 0 | 0 | 0.0000 |
| 14-languages-common | 4 | placebo | fail | 87 | 0 | 0 | 0.0000 |
| 14-languages-common | 4 | skill | pass | 53 | 0 | 0 | 0.0000 |
| 14-languages-common | 4 | none | fail | 61 | 0 | 0 | 0.0000 |
| 14-languages-common | 5 | placebo | fail | 75 | 0 | 0 | 0.0000 |
| 14-languages-common | 5 | skill | pass | 82 | 0 | 0 | 0.0000 |
| 14-languages-common | 5 | none | fail | 91 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 1 | placebo | fail | 90 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 1 | none | fail | 95 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 1 | skill | pass | 95 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 2 | none | fail | 84 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 2 | skill | pass | 55 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 2 | placebo | fail | 75 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 3 | skill | pass | 82 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 3 | none | fail | 84 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 3 | placebo | fail | 71 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 4 | none | fail | 52 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 4 | placebo | fail | 84 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 4 | skill | pass | 92 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 5 | placebo | fail | 42 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 5 | skill | pass | 49 | 0 | 0 | 0.0000 |
| 15-languages-obscure | 5 | none | fail | 80 | 0 | 0 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| serena-symbol-lookup | untestable | - | >= 1 (tol 0) | n=0 | "semantic code retrieval, editing, refactoring and debugging tools that are akin to an IDE's capabilities, oper" |
| serena-rename | untestable | - | >= 1 (tol 0) | n=0 | "rename \| yes (only symbols)" |
| serena-token-efficient | untestable | - | > 0 (tol 0) | n=0 | "Serena's symbolic editing tools are less error-prone and much more token-efficient than typical alternatives." |
| serena-40-languages | supported | 1 | >= 1 (tol 0) | n=15 | "we provide **support for over 40 programming languages**" |
| serena-jetbrains | untestable | - | untestable here | n=- | "Exclusive to the JetBrains plugin, Serena supports a highly general debugging tool, which allows an agent to s" |

- **serena-symbol-lookup** (untestable): Run error in 1 of 15 skill run(s): step budget exceeded: more than 16 tool steps; run stopped
- **serena-rename** (untestable): Run error in 3 of 5 skill run(s): step budget exceeded: more than 16 tool steps; run stopped
- **serena-token-efficient** (untestable): Run error in 4 of 35 skill run(s): step budget exceeded: more than 16 tool steps; run stopped
- **serena-jetbrains** (untestable): JetBrains backend only (paid plugin and IDE). This benchmark runs the free language-server (LSP) backend on the command line; move, inline, propagate deletions and interactive debugging are JetBrains features and stay untestable here.

## Verify

```bash
node dist/cli.js verify results/serena-command.json
```

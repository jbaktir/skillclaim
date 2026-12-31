# skillclaim result: superpowers (opencode)

Source: https://github.com/obra/superpowers @ `522986dabe61efd8bee711a6ffe30df679cf6195` (MIT)

## Environment

- Date: 2026-12-31T23:01:42.693Z
- Skill: superpowers, SKILL.md sha256 `d99826d54308ba6dcefa47d691d3fdbb69c24ff0994b56705be0ea66db86636f`, commit `522986dabe61efd8bee711a6ffe30df679cf6195`
- Agent: opencode (opencode opencode v2.6.4 (run --format json --auto)), model: local/qwen4, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 5 run(s) per arm per task, arms: skill, placebo, none, seed 42, 6 task(s), 30 pairs
- Reproduce: `VLLM_API_KEY=<local endpoint key> node dist/cli.js benchmark superpowers --out results --cache .skillclaim-cache`
- Trigger rate (skill arm): 3.3% (1/30 triggered, 0 unknown)
- Prompt tokens (cl100k instruction tokens per arm): skill 35656, placebo 35679, none 0
- Prompt leak check: 0/6 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `4739bebccb4c59b7a9f0dbe87724ca25b8a1208d97da210f77ade872f830db3e` (benchmarks/superpowers/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-auto-trigger | 5 | 0/5 | 0/5 | 1/5 | +20.0% | +20.0% | [0.0%, 60.0%] |
| 02-tdd | 5 | 0/5 | 1/5 | 0/5 | 0.0% | -20.0% | [0.0%, 0.0%] |
| 03-auto-trigger-python | 5 | 0/5 | 0/5 | 0/5 | 0.0% | 0.0% | [0.0%, 0.0%] |
| 04-auto-trigger-node2 | 5 | 0/5 | 0/5 | 0/5 | 0.0% | 0.0% | [0.0%, 0.0%] |
| 05-tdd-python | 5 | 1/5 | 0/5 | 1/5 | 0.0% | +20.0% | [-60.0%, 60.0%] |
| 06-tdd-node2 | 5 | 0/5 | 1/5 | 0/5 | 0.0% | -20.0% | [0.0%, 0.0%] |
| ALL | 30 | 1/30 | 2/30 | 2/30 | +3.3% | 0.0% | [-6.7%, 16.7%] |

Placebo control: a length-matched neutral instruction text (same instruction word count, no skill content or scripts) ran with the same prompt and tasks. Placebo pass rate 6.7% (2/30); skill vs placebo diff 0.0% [-13.3%, 13.3%], interval including zero.

Harness verdict (pass-rate lift with skill vs without): no clear pass-rate difference. The 95% interval for the pass-rate difference includes zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 23505 | 26449 | +2944 |
| Tokens in | 38327 | 51671 | +13343 |
| Tokens out | 669 | 883 | +215 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-auto-trigger | 1 | none | fail | 11757 | 34298 | 702 | 0.0000 |
| 01-auto-trigger | 1 | skill | fail | 12138 | 39326 | 536 | 0.0000 |
| 01-auto-trigger | 1 | placebo | fail | 18973 | 47027 | 685 | 0.0000 |
| 01-auto-trigger | 2 | skill | fail | 20863 | 57035 | 714 | 0.0000 |
| 01-auto-trigger | 2 | placebo | fail | 24364 | 55948 | 1091 | 0.0000 |
| 01-auto-trigger | 2 | none | fail | 20660 | 34956 | 547 | 0.0000 |
| 01-auto-trigger | 3 | none | fail | 42411 | 49515 | 885 | 0.0000 |
| 01-auto-trigger | 3 | placebo | fail | 39791 | 64681 | 1067 | 0.0000 |
| 01-auto-trigger | 3 | skill | fail | 27476 | 39452 | 750 | 0.0000 |
| 01-auto-trigger | 4 | none | fail | 15347 | 26770 | 291 | 0.0000 |
| 01-auto-trigger | 4 | placebo | fail | 19277 | 38209 | 701 | 0.0000 |
| 01-auto-trigger | 4 | skill | pass | 36983 | 89269 | 1624 | 0.0000 |
| 01-auto-trigger | 5 | placebo | fail | 24163 | 54783 | 858 | 0.0000 |
| 01-auto-trigger | 5 | skill | fail | 55873 | 68478 | 1550 | 0.0000 |
| 01-auto-trigger | 5 | none | fail | 14364 | 34882 | 711 | 0.0000 |
| 02-tdd | 1 | none | fail | 23366 | 49623 | 795 | 0.0000 |
| 02-tdd | 1 | placebo | fail | 32658 | 66263 | 1610 | 0.0000 |
| 02-tdd | 1 | skill | fail | 33132 | 57804 | 870 | 0.0000 |
| 02-tdd | 2 | placebo | fail | 35025 | 53468 | 607 | 0.0000 |
| 02-tdd | 2 | skill | fail | 25429 | 57944 | 1260 | 0.0000 |
| 02-tdd | 2 | none | fail | 24011 | 42320 | 597 | 0.0000 |
| 02-tdd | 3 | none | fail | 24365 | 42548 | 1006 | 0.0000 |
| 02-tdd | 3 | placebo | fail | 11933 | 29906 | 424 | 0.0000 |
| 02-tdd | 3 | skill | fail | 31771 | 65448 | 993 | 0.0000 |
| 02-tdd | 4 | skill | fail | 21504 | 56467 | 633 | 0.0000 |
| 02-tdd | 4 | placebo | fail | 24939 | 46640 | 899 | 0.0000 |
| 02-tdd | 4 | none | fail | 15250 | 26807 | 357 | 0.0000 |
| 02-tdd | 5 | placebo | pass | 29175 | 63393 | 1032 | 0.0000 |
| 02-tdd | 5 | none | fail | 19640 | 34269 | 554 | 0.0000 |
| 02-tdd | 5 | skill | fail | 29179 | 49076 | 898 | 0.0000 |
| 03-auto-trigger-python | 1 | placebo | fail | 21314 | 37517 | 660 | 0.0000 |
| 03-auto-trigger-python | 1 | skill | fail | 20453 | 40055 | 663 | 0.0000 |
| 03-auto-trigger-python | 1 | none | fail | 23398 | 33828 | 582 | 0.0000 |
| 03-auto-trigger-python | 2 | none | fail | 27076 | 34029 | 475 | 0.0000 |
| 03-auto-trigger-python | 2 | skill | fail | 19713 | 39688 | 884 | 0.0000 |
| 03-auto-trigger-python | 2 | placebo | fail | 20580 | 38717 | 420 | 0.0000 |
| 03-auto-trigger-python | 3 | placebo | fail | 28784 | 47374 | 1151 | 0.0000 |
| 03-auto-trigger-python | 3 | none | fail | 28906 | 57215 | 1019 | 0.0000 |
| 03-auto-trigger-python | 3 | skill | fail | 18872 | 39963 | 621 | 0.0000 |
| 03-auto-trigger-python | 4 | none | fail | 40143 | 57126 | 1009 | 0.0000 |
| 03-auto-trigger-python | 4 | placebo | fail | 33111 | 37502 | 406 | 0.0000 |
| 03-auto-trigger-python | 4 | skill | fail | 25534 | 51674 | 806 | 0.0000 |
| 03-auto-trigger-python | 5 | none | fail | 37524 | 41908 | 947 | 0.0000 |
| 03-auto-trigger-python | 5 | skill | fail | 41802 | 63518 | 863 | 0.0000 |
| 03-auto-trigger-python | 5 | placebo | fail | 23111 | 45434 | 611 | 0.0000 |
| 04-auto-trigger-node2 | 1 | none | fail | 37135 | 50354 | 995 | 0.0000 |
| 04-auto-trigger-node2 | 1 | placebo | fail | 27571 | 29935 | 319 | 0.0000 |
| 04-auto-trigger-node2 | 1 | skill | fail | 28674 | 57033 | 807 | 0.0000 |
| 04-auto-trigger-node2 | 2 | skill | fail | 29326 | 58000 | 1223 | 0.0000 |
| 04-auto-trigger-node2 | 2 | none | fail | 15437 | 27450 | 415 | 0.0000 |
| 04-auto-trigger-node2 | 2 | placebo | fail | 29257 | 38289 | 759 | 0.0000 |
| 04-auto-trigger-node2 | 3 | placebo | fail | 31782 | 47117 | 674 | 0.0000 |
| 04-auto-trigger-node2 | 3 | none | fail | 23768 | 49698 | 1031 | 0.0000 |
| 04-auto-trigger-node2 | 3 | skill | fail | 27602 | 40528 | 923 | 0.0000 |
| 04-auto-trigger-node2 | 4 | placebo | fail | 38163 | 54892 | 858 | 0.0000 |
| 04-auto-trigger-node2 | 4 | none | fail | 25534 | 35418 | 752 | 0.0000 |
| 04-auto-trigger-node2 | 4 | skill | fail | 30437 | 48110 | 593 | 0.0000 |
| 04-auto-trigger-node2 | 5 | skill | fail | 21358 | 40813 | 896 | 0.0000 |
| 04-auto-trigger-node2 | 5 | none | fail | 15861 | 27423 | 436 | 0.0000 |
| 04-auto-trigger-node2 | 5 | placebo | fail | 19336 | 39310 | 583 | 0.0000 |
| 05-tdd-python | 1 | none | fail | 32961 | 48998 | 965 | 0.0000 |
| 05-tdd-python | 1 | placebo | fail | 20444 | 53371 | 639 | 0.0000 |
| 05-tdd-python | 1 | skill | pass | 41512 | 91629 | 1463 | 0.0000 |
| 05-tdd-python | 2 | placebo | fail | 28470 | 70811 | 954 | 0.0000 |
| 05-tdd-python | 2 | none | pass | 17638 | 34691 | 702 | 0.0000 |
| 05-tdd-python | 2 | skill | fail | 12465 | 30923 | 430 | 0.0000 |
| 05-tdd-python | 3 | skill | fail | 20061 | 39653 | 776 | 0.0000 |
| 05-tdd-python | 3 | placebo | fail | 20849 | 37471 | 410 | 0.0000 |
| 05-tdd-python | 3 | none | fail | 17111 | 33869 | 434 | 0.0000 |
| 05-tdd-python | 4 | none | fail | 23219 | 34581 | 580 | 0.0000 |
| 05-tdd-python | 4 | skill | fail | 16715 | 51784 | 654 | 0.0000 |
| 05-tdd-python | 4 | placebo | fail | 26760 | 53744 | 778 | 0.0000 |
| 05-tdd-python | 5 | placebo | fail | 25383 | 40626 | 636 | 0.0000 |
| 05-tdd-python | 5 | none | fail | 17846 | 41046 | 648 | 0.0000 |
| 05-tdd-python | 5 | skill | fail | 18419 | 47635 | 665 | 0.0000 |
| 06-tdd-node2 | 1 | none | fail | 12791 | 27157 | 463 | 0.0000 |
| 06-tdd-node2 | 1 | placebo | pass | 22967 | 38674 | 753 | 0.0000 |
| 06-tdd-node2 | 1 | skill | fail | 27553 | 57185 | 1081 | 0.0000 |
| 06-tdd-node2 | 2 | skill | fail | 20337 | 31205 | 468 | 0.0000 |
| 06-tdd-node2 | 2 | placebo | fail | 71604 | 94016 | 4415 | 0.0000 |
| 06-tdd-node2 | 2 | none | fail | 15268 | 26966 | 453 | 0.0000 |
| 06-tdd-node2 | 3 | placebo | fail | 24709 | 46917 | 972 | 0.0000 |
| 06-tdd-node2 | 3 | skill | fail | 36452 | 48441 | 887 | 0.0000 |
| 06-tdd-node2 | 3 | none | fail | 19583 | 26890 | 374 | 0.0000 |
| 06-tdd-node2 | 4 | placebo | fail | 16823 | 46990 | 960 | 0.0000 |
| 06-tdd-node2 | 4 | skill | fail | 26839 | 60061 | 1363 | 0.0000 |
| 06-tdd-node2 | 4 | none | fail | 15119 | 27000 | 326 | 0.0000 |
| 06-tdd-node2 | 5 | placebo | fail | 24545 | 47324 | 1003 | 0.0000 |
| 06-tdd-node2 | 5 | skill | fail | 14989 | 31918 | 603 | 0.0000 |
| 06-tdd-node2 | 5 | none | fail | 47651 | 58183 | 1010 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| superpowers-auto-trigger | inconclusive | 0.066667 | >= 1 (tol 0) | n=15 | "The skills trigger automatically, you don't need to do anything special." |
| superpowers-checks-skills-first | inconclusive | 0.066667 | >= 1 (tol 0) | n=15 | "The agent checks for relevant skills before any task. Mandatory workflows, not suggestions." |
| superpowers-tdd-enforced | inconclusive | -0.066667 | >= 1 (tol 0) | n=15 | "Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit. Del" |
| superpowers-autonomous-hours | untestable | - | untestable here | n=- | "It's not uncommon for your agent to work autonomously for a couple hours at a time without deviating from the " |
| superpowers-telemetry-scope | untestable | - | untestable here | n=- | "It does not include any details about your project, prompt, or coding agent." |

- **superpowers-auto-trigger** (inconclusive): Inconclusive: 95% interval [0.0%, 20.0%] crosses zero. Measured 0.066667 compared with expected >= 1.
- **superpowers-checks-skills-first** (inconclusive): Inconclusive: 95% interval [0.0%, 20.0%] crosses zero. Measured 0.066667 compared with expected >= 1.
- **superpowers-tdd-enforced** (inconclusive): Inconclusive: 95% interval [-26.7%, 13.3%] crosses zero. Measured -0.066667 compared with expected >= 1.
- **superpowers-autonomous-hours** (untestable): Untestable here: needs a long multi-hour or multi-turn session, subagents, or a live network capture of the visual companion behind a logged-in coding agent. The opencode adapter runs one short single-session task on a local model with no network telemetry and no subagents.
- **superpowers-telemetry-scope** (untestable): Untestable here: needs a long multi-hour or multi-turn session, subagents, or a live network capture of the visual companion behind a logged-in coding agent. The opencode adapter runs one short single-session task on a local model with no network telemetry and no subagents.

## Verify

```bash
node dist/cli.js verify results/superpowers-opencode.json
```

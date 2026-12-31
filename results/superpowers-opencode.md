# skillclaim result: superpowers (opencode)

Source: https://github.com/obra/superpowers @ `522986dabe61efd8bee711a6ffe30df679cf6195` (MIT)

## Environment

- Date: 2026-12-31T21:54:00.178Z
- Skill: superpowers, SKILL.md sha256 `d99826d54308ba6dcefa47d691d3fdbb69c24ff0994b56705be0ea66db86636f`, commit `522986dabe61efd8bee711a6ffe30df679cf6195`
- Agent: opencode (opencode opencode v2.6.4 (run --format json --auto)), model: local/qwen4, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 5 run(s) per arm per task, arms: skill, placebo, none, seed 42, 2 task(s), 10 pairs
- Reproduce: `VLLM_API_KEY=<local endpoint key> node dist/cli.js benchmark superpowers --out results --cache .skillclaim-cache`
- Trigger rate (skill arm): 0.0% (0/10 triggered, 0 unknown)
- Prompt tokens (instruction words per arm): skill 23786, placebo 23786, none 0
- Prompt leak check: 0/2 task prompts checked against answer terms, clean
- Pre-registration: manifest sha256 `e7ece16e160ad8825ead1fadb6dd45f6f8b28712a800fbd27ec7ec58020048ec` (benchmarks/superpowers/manifest.json)

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI (skill vs none) |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-auto-trigger | 5 | 0/5 | 0/5 | 1/5 | +20.0% | +20.0% | [0.0%, 60.0%] |
| 02-tdd | 5 | 2/5 | 0/5 | 2/5 | 0.0% | +40.0% | [-80.0%, 80.0%] |
| ALL | 10 | 2/10 | 0/10 | 3/10 | +10.0% | +30.0% | [-30.0%, 50.0%] |

Placebo control: a length-matched neutral instruction text (same instruction word count, no skill content or scripts) ran with the same prompt and tasks. Placebo pass rate 0.0% (0/10); skill vs placebo diff +30.0% [0.0%, 60.0%], interval including zero.

Harness verdict (pass-rate lift with skill vs without): no clear pass-rate difference. The 95% interval for the pass-rate difference includes zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 14283 | 20033 | +5750 |
| Tokens in | 42122 | 57805 | +15683 |
| Tokens out | 743 | 926 | +184 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-auto-trigger | 1 | none | fail | 11166 | 34337 | 554 | 0.0000 |
| 01-auto-trigger | 1 | skill | fail | 14229 | 48535 | 652 | 0.0000 |
| 01-auto-trigger | 1 | placebo | fail | 13547 | 47404 | 888 | 0.0000 |
| 01-auto-trigger | 2 | skill | fail | 14404 | 47948 | 753 | 0.0000 |
| 01-auto-trigger | 2 | placebo | fail | 20723 | 69662 | 1710 | 0.0000 |
| 01-auto-trigger | 2 | none | fail | 13002 | 42875 | 826 | 0.0000 |
| 01-auto-trigger | 3 | none | fail | 14039 | 48891 | 927 | 0.0000 |
| 01-auto-trigger | 3 | placebo | fail | 16636 | 55049 | 1045 | 0.0000 |
| 01-auto-trigger | 3 | skill | pass | 25247 | 80871 | 1249 | 0.0000 |
| 01-auto-trigger | 4 | none | fail | 11723 | 35534 | 790 | 0.0000 |
| 01-auto-trigger | 4 | placebo | fail | 19097 | 55774 | 1493 | 0.0000 |
| 01-auto-trigger | 4 | skill | fail | 15406 | 49186 | 915 | 0.0000 |
| 01-auto-trigger | 5 | placebo | fail | 18157 | 65990 | 1226 | 0.0000 |
| 01-auto-trigger | 5 | skill | fail | 17806 | 58629 | 1085 | 0.0000 |
| 01-auto-trigger | 5 | none | fail | 14713 | 56329 | 694 | 0.0000 |
| 02-tdd | 1 | none | pass | 13923 | 42765 | 1026 | 0.0000 |
| 02-tdd | 1 | placebo | fail | 11228 | 38623 | 547 | 0.0000 |
| 02-tdd | 1 | skill | fail | 15277 | 48966 | 868 | 0.0000 |
| 02-tdd | 2 | placebo | fail | 17278 | 55572 | 1155 | 0.0000 |
| 02-tdd | 2 | skill | fail | 13362 | 48697 | 626 | 0.0000 |
| 02-tdd | 2 | none | pass | 10948 | 34974 | 798 | 0.0000 |
| 02-tdd | 3 | none | fail | 12408 | 49176 | 744 | 0.0000 |
| 02-tdd | 3 | placebo | fail | 10567 | 38947 | 644 | 0.0000 |
| 02-tdd | 3 | skill | pass | 26359 | 90040 | 1532 | 0.0000 |
| 02-tdd | 4 | skill | pass | 15744 | 48540 | 598 | 0.0000 |
| 02-tdd | 4 | placebo | fail | 26762 | 46751 | 893 | 0.0000 |
| 02-tdd | 4 | none | fail | 27267 | 49308 | 683 | 0.0000 |
| 02-tdd | 5 | placebo | fail | 25630 | 45652 | 644 | 0.0000 |
| 02-tdd | 5 | none | fail | 13641 | 27034 | 385 | 0.0000 |
| 02-tdd | 5 | skill | fail | 42492 | 56641 | 986 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | n | Quote |
| --- | --- | --- | --- | ---: | --- |
| superpowers-auto-trigger | inconclusive | 0.2 | >= 1 (tol 0) | n=5 | "The skills trigger automatically, you don't need to do anything special." |
| superpowers-checks-skills-first | inconclusive | 0.2 | >= 1 (tol 0) | n=5 | "The agent checks for relevant skills before any task. Mandatory workflows, not suggestions." |
| superpowers-tdd-enforced | inconclusive | 0.4 | >= 1 (tol 0) | n=5 | "Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit. Del" |
| superpowers-autonomous-hours | untestable | - | untestable here | n=- | "It's not uncommon for your agent to work autonomously for a couple hours at a time without deviating from the " |
| superpowers-telemetry-scope | untestable | - | untestable here | n=- | "It does not include any details about your project, prompt, or coding agent." |

- **superpowers-auto-trigger** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3); 95% interval [0.0%, 60.0%] crosses zero. Measured 0.2 compared with expected >= 1.
- **superpowers-checks-skills-first** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3); 95% interval [0.0%, 60.0%] crosses zero. Measured 0.2 compared with expected >= 1.
- **superpowers-tdd-enforced** (inconclusive): Inconclusive: n=5 (<6); 1 task(s) (<3); 95% interval [0.0%, 80.0%] crosses zero. Measured 0.4 compared with expected >= 1.
- **superpowers-autonomous-hours** (untestable): Untestable here: needs a long multi-hour or multi-turn session, subagents, or a live network capture of the visual companion behind a logged-in coding agent. The opencode adapter runs one short single-session task on a local model with no network telemetry and no subagents.
- **superpowers-telemetry-scope** (untestable): Untestable here: needs a long multi-hour or multi-turn session, subagents, or a live network capture of the visual companion behind a logged-in coding agent. The opencode adapter runs one short single-session task on a local model with no network telemetry and no subagents.

## Verify

```bash
node dist/cli.js verify results/superpowers-opencode.json
```

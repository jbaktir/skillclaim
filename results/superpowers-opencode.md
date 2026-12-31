# skillclaim result: superpowers (opencode)

Source: https://github.com/obra/superpowers @ `522986dabe61efd8bee711a6ffe30df679cf6195` (MIT)

## Environment

- Date: 2026-12-31T19:51:10.656Z
- Skill: superpowers, SKILL.md sha256 `d99826d54308ba6dcefa47d691d3fdbb69c24ff0994b56705be0ea66db86636f`, commit `522986dabe61efd8bee711a6ffe30df679cf6195`
- Agent: opencode (opencode opencode v2.6.4 (run --format json --auto)), model: local/qwen4, temperature: n/a
- Node: v22.23.2, machine: ubuntu, linux 7.0.0-56-generic x64, CPU: AMD Ryzen 9 3900X 12-Core Processor
- Design: 1 run(s) per arm per task, arms: skill, placebo, none, seed 42, 2 task(s), 2 pairs
- Reproduce: `VLLM_API_KEY=<local endpoint key> node dist/cli.js benchmark superpowers --out results --cache .skillclaim-cache`

## Pass rate

| Task | Pairs | Pass none | Pass placebo | Pass skill | Skill vs none | Skill vs placebo | 95% CI |
| --- | ---: | ---: | ---: | ---: | ---: | --- | --- |
| 01-auto-trigger | 1 | 0/1 | 0/1 | 0/1 | 0.0% | 0.0% [-79.3%, 79.3%] | [-79.3%, 79.3%] |
| 02-tdd | 1 | 0/1 | 0/1 | 1/1 | +100.0% | +100.0% [-12.2%, 100.0%] | [-12.2%, 100.0%] |
| ALL | 2 | 0/2 | 0/2 | 1/2 | +50.0% | +50.0% [-27.3%, 90.5%] | [-27.3%, 90.5%] |

Placebo control: an empty skill folder (no SKILL.md, no scripts) ran with the same prompt and tasks. Placebo pass rate 0.0% (0/2); skill vs placebo diff +50.0% [-27.3%, 90.5%], interval including zero.

Harness verdict (pass-rate lift with skill vs without): no clear pass-rate difference. The 95% interval for the pass-rate difference includes zero.

## Cost per run

| Metric | Without skill | With skill | Diff |
| --- | ---: | ---: | ---: |
| Wall time (ms) | 14735 | 24802 | +10067 |
| Tokens in | 49200 | 82326 | +33127 |
| Tokens out | 724 | 1653 | +929 |
| Cost (USD) | 0.0000 | 0.0000 | 0.0000 |

## Raw runs

| Task | Run | Arm | Pass | Wall ms | Tokens in | Tokens out | Cost USD |
| --- | ---: | --- | --- | ---: | ---: | ---: | ---: |
| 01-auto-trigger | 1 | none | fail | 12912 | 41848 | 650 | 0.0000 |
| 01-auto-trigger | 1 | skill | fail | 13215 | 40168 | 797 | 0.0000 |
| 01-auto-trigger | 1 | placebo | fail | 9961 | 26846 | 403 | 0.0000 |
| 02-tdd | 1 | skill | pass | 36388 | 124484 | 2508 | 0.0000 |
| 02-tdd | 1 | placebo | fail | 10219 | 26897 | 426 | 0.0000 |
| 02-tdd | 1 | none | fail | 16558 | 56551 | 797 | 0.0000 |

## Claim verdicts

| Claim | Verdict | Measured | Expected | Quote |
| --- | --- | --- | --- | --- |
| superpowers-auto-trigger | not_supported | 0 | >= 1 (tol 0) | "The skills trigger automatically, you don't need to do anything special." |
| superpowers-checks-skills-first | not_supported | 0 | >= 1 (tol 0) | "The agent checks for relevant skills before any task. Mandatory workflows, not suggestions." |
| superpowers-tdd-enforced | supported | 1 | >= 1 (tol 0) | "Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit. Del" |
| superpowers-autonomous-hours | untestable | - | untestable here | "It's not uncommon for your agent to work autonomously for a couple hours at a time without deviating from the " |
| superpowers-telemetry-scope | untestable | - | untestable here | "It does not include any details about your project, prompt, or coding agent." |

- **superpowers-auto-trigger** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **superpowers-checks-skills-first** (not_supported): Measured 0 compared with expected >= 1 (tolerance 0).
- **superpowers-autonomous-hours** (untestable): Untestable here: needs a long multi-hour or multi-turn session, subagents, or a live network capture of the visual companion behind a logged-in coding agent. The opencode adapter runs one short single-session task on a local model with no network telemetry and no subagents.
- **superpowers-telemetry-scope** (untestable): Untestable here: needs a long multi-hour or multi-turn session, subagents, or a live network capture of the visual companion behind a logged-in coding agent. The opencode adapter runs one short single-session task on a local model with no network telemetry and no subagents.

## Verify

```bash
node dist/cli.js verify results/superpowers-opencode.json
```

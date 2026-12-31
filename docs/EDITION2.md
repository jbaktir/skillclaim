> **Historical report (edition 2, length/word-matched placebo).** The current rerun with 3+ tasks per claim and a token-matched placebo is in [EDITION3.md](EDITION3.md).

# Edition 2 rerun: old versus new

Date: 2026-12-31. This is the record of the edition 2 rerun. The rerun set is
the claims that passed on small samples: all headroom claims, superpowers TDD
(whole superpowers benchmark rerun with 5 runs per arm), RTK's output cut
(whole rtk benchmark rerun with 5 runs per arm), plus serena after the step
budget fix. Old results are from commit `9fb6aef`; new results are the current
`results/*.json`. Every file passes `node dist/cli.js verify <file>`.

Changes in the rerun:

- **Length-matched placebo.** The placebo arm gets a neutral `SKILL.md` with the
  same instruction word count as the skill, similar imperative filler and no
  skill content or scripts. Prompt tokens per arm: headroom skill 1121 / placebo
  1121 / none 0; superpowers skill 23786 / placebo 23786 / none 0. Tool
  benchmarks (rtk, serena, graphify, dcp) install no SKILL.md, so no length
  match applies.
- **Defaults.** 5 runs per arm and at least 3 tasks per claim. A claim reports n
  and a bootstrap 95% interval. When n < 6, when the claim covers fewer than 3
  tasks, or when the interval crosses zero, the verdict is **inconclusive**.
- **Run errors.** A crashed or budget-stopped agent run is a run error, never a
  claim verdict. The Serena agent now has a hard step budget (`SERENA_MAX_STEPS`,
  default 16 tool steps).
- **DCP naming.** DCP's skill-arm check is called **loaded** (the plugin
  loaded), not triggered. Its numbers are unchanged; only the field and docs
  were renamed (`summary.loads`, `loaded` per run).

The old verdicts of the untouched files (caveman, graphify, ponytail, dcp)
stay as they were: they predate edition 2 and still verify under the edition 1
rules.

## Old versus new, per claim

Old n is the old report's pair count (often all tasks × runs, even for a
one-task claim). New n is the pair count in the claim's own scope.

### headroom (deterministic command agent; 5 tasks)

Placebo: old 0/25, new matched placebo 0/25. Skill 20/25 both runs. Skill vs
placebo diff +80.0%, old 95% interval [56.7%, 91.1%], new bootstrap 95%
interval [64.0%, 96.0%]. The skill still beats the matched placebo on every
passing task.

| Claim | Old n | Old verdict | Old number | New n | New verdict | New number | New 95% CI | Changed |
| --- | ---: | --- | --- | ---: | --- | --- | --- | --- |
| headroom-fewer-tokens | 25 | supported | 84.58% fewer words | 25 | supported | 84.58% fewer words | [55.29%, 100%] | no |
| headroom-json-rows | 25 | supported | 1 (5/5) | 5 | **inconclusive** | 1 (5/5) | [100%, 100%] | yes: n=5, 1 task |
| headroom-log-errors | 25 | not_supported | 0 (0/5) | 5 | **inconclusive** | 0 (0/5) | [0%, 0%] | yes: n=5, 1 task, CI crosses zero |
| headroom-search-bm25 | 25 | supported | 1 (5/5) | 5 | **inconclusive** | 1 (5/5) | [100%, 100%] | yes: n=5, 1 task |
| headroom-code-signatures | 25 | supported | 1 (5/5) | 5 | **inconclusive** | 1 (5/5) | [100%, 100%] | yes: n=5, 1 task |
| headroom-context-window | 25 | supported | 1 (5/5) | 5 | **inconclusive** | 1 (5/5) | [100%, 100%] | yes: n=5, 1 task |
| headroom-verbosity-output | - | untestable | - | - | untestable | - | - | no |
| headroom-upstream-ratios | - | untestable | - | - | untestable | - | - | no |

### superpowers (opencode + local qwen4; 2 tasks)

Placebo: old empty folders 0/2, new matched neutral text 0/10. Skill 3/10 vs
none 2/10 vs placebo 0/10. Skill vs placebo +30.0%, new 95% interval [−30.0%,
50.0%]. Trigger rate on the new skill runs: 0/10 (the model never loaded a
superpowers skill). The skill still beats the matched placebo on TDD (2/5 vs
0/5) and on task 01 (1/5 vs 0/5), so the earlier lift was not instruction
length; the sample is now still too small (n=5, one task per claim).

| Claim | Old n | Old verdict | Old number | New n | New verdict | New number | New 95% CI | Changed |
| --- | ---: | --- | --- | ---: | --- | --- | --- | --- |
| superpowers-auto-trigger | 2 | not_supported | 0 | 5 | **inconclusive** | 0.2 | [0%, 60%] | yes: n=5, 1 task, CI crosses zero |
| superpowers-checks-skills-first | 2 | not_supported | 0 | 5 | **inconclusive** | 0.2 | [0%, 60%] | yes: n=5, 1 task, CI crosses zero |
| superpowers-tdd-enforced | 2 | supported | 1 (1/1 vs 0/1) | 5 | **inconclusive** | 0.4 (2/5 vs 0/5) | [0%, 80%] | yes: n=5, 1 task, CI crosses zero |
| superpowers-autonomous-hours | - | untestable | - | - | untestable | - | - | no |
| superpowers-telemetry-scope | - | untestable | - | - | untestable | - | - | no |

### rtk (tool benchmark, command agent + opencode task 09; 9 tasks)

Placebo: old 1/9, new 5/45 (the raw opencode task passes in every arm). Skill
35/45 vs none 5/45, skill vs placebo +66.7% [53.3%, 80.0%]. Output cut task 07
still passes with rtk 5/5 vs placebo 0/5; the claim is inconclusive only because
its scope is one task with n=5.

| Claim | Old n | Old verdict | Old number | New n | New verdict | New number | New 95% CI | Changed |
| --- | ---: | --- | --- | ---: | --- | --- | --- | --- |
| rtk-output-90 | 9 | supported | 1 (max cut 96.6%) | 5 | **inconclusive** | 1 (task 07 5/5 vs 0/5) | [100%, 100%] | yes: n=5, 1 task |
| rtk-compress | 9 | not_supported | 0.666667 | 15 | not_supported | 0.666667 | [40%, 86.7%] | no |
| rtk-every-filter-20 | 9 | not_supported | 0.666667 | 30 | not_supported | 0.666667 | [50%, 83.3%] | no |
| rtk-100-25ms-noconfig | 9 | not_supported | 0 (25.25 ms) | 5 | **inconclusive** | 1 (task 08 5/5) | [100%, 100%] | yes: n=5, 1 task; timing is noisy |
| rtk-opencode-plugin | 9 | supported | 1.63% fewer prompt tokens | 5 | **inconclusive** | −13% (more prompt tokens with plugin) | [−4087%, 126%] | yes: noisy tokens, CI crosses zero |
| rtk-honest-note | - | untestable | - | - | untestable | - | - | no |
| rtk-token-cost-api | - | untestable | - | - | untestable | - | - | no |

### serena (tool benchmark, LSP mode; 3 tasks, 1 run per arm)

Skill 2/3, placebo 0/3, none 0/3; skill vs placebo +66.7% [0%, 100%]. Trigger
rate 3/3 skill runs called a Serena tool. The rename skill run hit the new
16-step budget and exited 1 with error `step budget exceeded: more than 16 tool
steps; run stopped`.

| Claim | Old n | Old verdict | Old number | New n | New verdict | New number | New 95% CI | Changed |
| --- | ---: | --- | --- | ---: | --- | --- | --- | --- |
| serena-symbol-lookup | 3 | supported | 1 | 1 | **inconclusive** | 1 | [100%, 100%] | yes: n=1, 1 task |
| serena-rename | 3 | not_supported | 0 (agent crash) | 0 | **untestable** | - | - | yes: run error, not a verdict |
| serena-token-efficient | 3 | not_supported | −169.38% | 0 | **untestable** | - | - | yes: rename run error is in scope |
| serena-40-languages | 3 | supported | 1 | 1 | **inconclusive** | 1 | [100%, 100%] | yes: n=1, 1 task |
| serena-jetbrains | - | untestable | - | - | untestable | - | - | no |

## Verdicts that changed

- **headroom**: 4 supported → inconclusive (json-rows, search-bm25,
  code-signatures, context-window); 1 not_supported → inconclusive
  (log-errors). Only headroom-fewer-tokens stays supported (n=25, 5 tasks).
- **superpowers**: tdd-enforced supported → inconclusive; auto-trigger and
  checks-skills-first not_supported → inconclusive.
- **rtk**: output-90 supported → inconclusive; 100-25ms-noconfig not_supported →
  inconclusive (it passed this time; the latency check is timing-sensitive);
  opencode-plugin supported → inconclusive (the new 5-run measurement went
  negative).
- **serena**: symbol-lookup and 40-languages supported → inconclusive;
  rename not_supported → untestable (step budget run error);
  token-efficient not_supported → untestable (the crashed rename run is in its
  scope).
- **unchanged**: caveman, graphify, ponytail, dcp (old edition 1 files).
- **kept supported**: only headroom-fewer-tokens in the rerun set. Its skill
  number is the same (84.58% fewer words) and it still beats the matched
  placebo (20/25 vs 0/25).

## Crash fix (Serena rename)

`benchmarks/serena/agent.mjs` now counts tool steps from the opencode event
stream and kills the run when it goes over `SERENA_MAX_STEPS` (default 16). It
writes `stepCount`, `stepBudget`, `stepBudgetExceeded` and `error` to
`meta.json`, writes the error to stderr and exits 1. The harness stores the run
error in `runsData` and `evaluateClaim` returns **untestable** for a claim whose
skill run failed at the agent level. The stored skill rename run now has exit 1
and the run error above; the rename claim is untestable, not not_supported.

## What is still weak

- Single-task claims cannot reach the 3-task minimum with the current one-task
  checks. headroom's five transform claims, superpowers' three claims and
  rtk's output-cut and latency claims need 2+ more task variants each to get a
  verdict again.
- The length-matched placebo matches word count, not token count or meaning.
  It does not test whether a skill's domain wording, structure or examples
  matter, only that extra imperative filler does not explain the lift.
- serena still has 1 run per arm; all its testable claims have n = 1 (or n = 0
  after the rename run error). Its 40+ languages check only counts bullets.
- rtk's opencode token task is noisy (5 runs, −13% to +126% interval) and the
  latency check crossed 25 ms in one run and passed in another.
- Old untouched files (caveman, graphify, ponytail, dcp) still use edition 1
  verdicts, an empty placebo folder, 1 run per arm and unknown trigger data.
  DCP's `loaded` still only means the plugin loaded; it did not prune.
- The headroom agent is deterministic, so its results test the helper scripts,
  not whether a model chooses the skill.

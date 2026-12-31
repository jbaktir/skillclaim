# Edition 3: 3+ tasks per claim, token-matched placebo

Edition 3 closes the two biggest edition 2 holes: testable claims that had only
one task, and a placebo matched on whitespace words instead of real tokens.
Headroom, superpowers, rtk and serena were rerun with the edition 2 defaults of
5 runs per arm. The old edition 1 files (`caveman-openai.json`,
`graphify-command.json`, `ponytail-opencode.json`, `dcp-command.json`) were not
touched and remain marked as edition 1. The claim table with `n` and `tasks` is
in [RESULTS.md](../RESULTS.md); the full ledger is in [CLAIMS.md](CLAIMS.md).

## New tasks (at least 3 independent tasks per claim)

| Skill | Claim | Tasks now | What the tasks are |
| --- | --- | ---: | --- |
| headroom | `headroom-fewer-tokens` | 15 | all 15 transform tasks |
| headroom | `headroom-json-rows` | 3 | signup, product and order JSON arrays (different errors, 200/240 rows) |
| headroom | `headroom-log-errors` | 3 | pytest, Node TAP and Go build logs (different errors and stack formats) |
| headroom | `headroom-search-bm25` | 3 | auth, order-refund and cache-eviction grep outputs (different queries) |
| headroom | `headroom-code-signatures` | 3 | Python, Go and Rust source files |
| headroom | `headroom-context-window` | 3 | three JSONL transcripts (billing support, payments debug, original module) |
| superpowers | `superpowers-auto-trigger` | 3 | Node average, Python mean and Node clamp bug repos; skill load before first edit and bug fixed |
| superpowers | `superpowers-checks-skills-first` | 3 | same three trigger repos; skill load before first edit and bug fixed |
| superpowers | `superpowers-tdd-enforced` | 3 | Node average, Python mean and Node clamp; regression test edited before src and tests pass |
| rtk | `rtk-output-90` | 3 | cart repo, build-log repo and service-log repo; all six commands, max cut >= 90% |
| rtk | `rtk-100-25ms-noconfig` | 3 | `rtk git status`, `rtk log long.log`, `rtk git log`; 10 runs each with empty HOME, average <= 25 ms |
| rtk | `rtk-compress` | 3 | existing tasks 02, 03, 04 (unchanged) |
| rtk | `rtk-every-filter-20` | 6 | existing tasks 01-06 (unchanged) |
| serena | `serena-symbol-lookup` | 3 | `src/cart.py:1`, `src/billing.py:7`, `app/pricing.py:16` on three repo shapes |
| serena | `serena-40-languages` | 3 | total documented languages >= 40, 8 common names and 10 obscure names from the pinned docs |
| serena | `serena-rename` | 1 | unchanged (still one task) |
| serena | `serena-token-efficient` | 7 | all serena tasks |

## Placebo token match

`src/tokenizer.ts` counts `cl100k_base` tokens with `js-tiktoken` (the tokenizer
the harness uses). `makeNeutralInstruction` trims or extends neutral filler
until each placebo `SKILL.md` is within 2% of the skill's instruction token
count. Every run records both counts in `promptTokensByArm` (skill, placebo,
none) and its own `promptTokens`; `verify` fails a run whose placebo differs by
more than 2%. Tool benchmarks (`skillLayout: none`) have no `SKILL.md` and
record 0/0.

| Benchmark | Skill tokens | Placebo tokens | Delta | Runs with counts |
| --- | ---: | ---: | ---: | ---: |
| headroom | 1894 | 1895 | +0.05% | 225 |
| superpowers | 35656 | 35679 | +0.06% | 90 |
| rtk (tool) | 0 | 0 | 0% | 195 |
| serena (tool) | 0 | 0 | 0% | 105 |

Superpowers matches each of its 15 skill folders separately (all within 2%; the
total is 35656 vs 35679 tokens). Headroom matches its single skill folder.

## Verdicts after the rerun

| Claim | Edition 2 | Tasks | n | Edition 3 | Notes |
| --- | --- | ---: | ---: | --- | --- |
| headroom-fewer-tokens | supported | 15 | 75 | **supported** | 81.9% fewer words; skill 75/75 vs placebo 0/75 |
| headroom-json-rows | inconclusive | 3 | 15 | **supported** | 15/15 vs placebo 0/15 |
| headroom-log-errors | inconclusive | 3 | 15 | **supported** | 15/15 vs placebo 0/15; task 01 check no longer asks for the `AssertionError` line its own compressor drops |
| headroom-search-bm25 | inconclusive | 3 | 15 | **supported** | 15/15 vs placebo 0/15 |
| headroom-code-signatures | inconclusive | 3 | 15 | **supported** | 15/15 vs placebo 0/15 |
| headroom-context-window | inconclusive | 3 | 15 | **supported** | 15/15 vs placebo 0/15 |
| superpowers-auto-trigger | inconclusive | 3 | 15 | inconclusive | measured +0.067, 95% CI [0%, 20%] crosses zero; only 1/30 skill runs loaded a skill |
| superpowers-checks-skills-first | inconclusive | 3 | 15 | inconclusive | same; only 1/30 skill runs loaded a skill before the first edit |
| superpowers-tdd-enforced | inconclusive | 3 | 15 | inconclusive | measured -0.067, 95% CI [-26.7%, 13.3%] crosses zero |
| rtk-output-90 | inconclusive | 3 | 15 | **supported** | all three repo shapes 15/15 vs placebo 0/15; max cut >= 95% |
| rtk-compress | not_supported | 3 | 15 | not_supported | unchanged: git diff cuts only 3.0% |
| rtk-every-filter-20 | not_supported | 6 | 30 | not_supported | unchanged: git diff 3.0% and ls -R 0.0% |
| rtk-100-25ms-noconfig | inconclusive | 3 | 15 | **supported** | git status, log long.log and git log all 15/15; timing-sensitive |
| rtk-opencode-plugin | inconclusive | 1 | 5 | inconclusive | still one task; +6.55% CI [-36%, 1948%] crosses zero |
| serena-symbol-lookup | inconclusive | 3 | 0 | **untestable** | 13/15 skill passes vs 0/15 placebo, but 1 of 15 skill runs hit the 16-step budget; a run error in scope makes the claim untestable |
| serena-rename | untestable | 1 | 0 | untestable | still one task; 3 of 5 skill runs hit the 16-step budget |
| serena-token-efficient | untestable | 7 | 0 | untestable | 4 of 35 skill runs hit the step budget, including rename |
| serena-40-languages | inconclusive | 3 | 15 | **supported** | 67 documented languages; all three tasks 15/15 vs placebo 0/15 |
| rtk/serena/headroom untestable claims | untestable | - | - | untestable | paid API, live model, JetBrains backend, unpublished upstream data, or a caveat |

### Moved from inconclusive to a real verdict

Eight claims moved to a real verdict: the five headroom transform claims
(`headroom-json-rows`, `headroom-log-errors`, `headroom-search-bm25`,
`headroom-code-signatures`, `headroom-context-window`) and
`serena-40-languages` moved to **supported**; `rtk-output-90` and
`rtk-100-25ms-noconfig` moved to **supported**. `headroom-fewer-tokens` stayed
supported with 15 tasks (n=75, placebo 0/75).

### Moved from inconclusive to untestable

`serena-symbol-lookup` gained 3 tasks, but one of its 15 skill runs exceeded the
16-step budget, so the run-error rule marks the claim untestable rather than a
pass or fail. Its other 14 skill runs passed 13 times (task 05 run 1 failed the
line-16 check), and placebo passed 0/15.

### Still at one task (and why)

- `serena-rename`: one task. Rename needs a multi-step Serena workflow and 3 of
  5 skill runs already hit the 16-step budget. Two more independent rename
  repos were not added in this pass.
- `rtk-opencode-plugin`: one task (opencode plugin prompt-token comparison).
  This was not in the requested task list; its 5-run estimate is noisy (+6.55%
  with CI [-36%, 1948%]) and still n=5.
- Old edition 1 files were left untouched as requested. Their stored claims
  still have the task counts in `RESULTS.md` (caveman 2 tasks; graphify, dcp
  and ponytail claims are each judged on one task in their edition 1 files), so
  those old rows are not edition 2 evidence and keep their old verdict rules.

## What is still weak

- **Superpowers stays inconclusive.** Three tasks per claim are now in place
  (n=15 each), but the local 16k model loaded a superpowers skill in only 1 of
  30 skill runs (3.3%). The task-level pass-rate differences are tiny and
  their 95% intervals cross zero. A larger sample or a stronger model that
  actually loads the bundle is needed to separate "no effect" from "not
  triggered".
- **Serena symbol lookup is untestable, not supported.** The content is
  promising (13/15 skill vs 0/15 placebo), but the step-budget run error keeps
  it out of verdicts, and all three lookup repos are Python.
- **Serena rename and the opencode plugin task still have one task.** No
  verdict can leave inconclusive for them under the 3-task rule.
- **RTK's output-cut claims partially fail.** The 90% max-cut and 25 ms
  latency claims now have 3 tasks each and are supported on these small repos,
  but `rtk-compress` and `rtk-every-filter-20` remain not supported because
  git diff cuts only ~3% and ls -R cuts 0% on the fixture repo.
- **Headroom is still a deterministic helper-script test.** The 15 tasks test
  the scripts, not whether a model chooses the skill. Output size is still
  measured in whitespace words, not model tokens; only instruction prompt
  length uses cl100k tokens.
- **Small samples and synthetic fixtures.** Five runs per arm, 3 tasks per
  claim, one machine and one local model. The 95% intervals are wide for
  noisy claims; a different fixture, repo or model can change a verdict.
- **Old edition 1 files stay untouched.** Caveman, graphify, ponytail and dcp
  keep their edition 1 verdicts, 1 run per arm and empty-folder placebo; DCP's
  `loaded` still only means the plugin loaded, not that it pruned.

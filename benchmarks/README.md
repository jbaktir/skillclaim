# Benchmarks

One folder per third-party skill. Each folder holds the skill's public claims
copied word for word, one measurable test per claim, the tasks and checks, and
the exact command to repeat the run.

## Layout

```
benchmarks/
  lock.json              pinned repo, commit SHA, license, and SHA-256 of every pinned file
  caveman/
    manifest.json        claims (quote, source link, date read), test spec, run block, reproduce command
    tasks/<task>/        prompt.md, task.json, check.mjs
    repo/                fixture workspace copied for each run
  headroom/
    manifest.json
    agent.mjs            deterministic local agent: runs the skill's own helper scripts when the skill is present
    fixtures/            synthetic tool outputs (pytest log, grep output, JSON rows, Python file, chat transcript)
    tasks/<task>/        5 tasks, one per transform or context claim, each with check.mjs
    repo/
  superpowers/
    manifest.json        claims, run block (opencode + local model), promptMode none, skillLayout skills-dir
    tasks/<task>/        2 tasks (auto trigger, TDD order) with check.mjs reading opencode-output.jsonl
    repo/                small Node.js fixture repo with one bug
```

Every benchmark runs three arms: skill, placebo (empty skill folder, same prompt) and none. Run blocks and claim tests live in each manifest.

## Commands

```bash
node dist/cli.js benchmark headroom
node dist/cli.js verify results/headroom-command.json
```

`benchmark <name>`:
1. Reads the pinned commit from `benchmarks/lock.json`.
2. Fetches the repo tarball from codeload at that commit into `.skillclaim-cache/<name>` (gitignored). Third-party code is not stored in this repo.
3. Checks the SHA-256 of every pinned file. A mismatch stops the run.
4. Runs the tasks with `runSuite` and evaluates the claims from the summary.
5. Writes `results/<name>-<agent>.json` (raw runs, summary, environment, claim verdicts) and `results/<name>-<agent>.md`, plus `results/<name>-<agent>/report.html`.

`verify` re-checks the stored summary and claim verdicts against the raw runs.

## Adding a skill

1. Find the repo and the current commit SHA on its default branch.
2. Read the README at that SHA. Copy each concrete, measurable claim word for word. Do not invent or paraphrase claims.
3. Decide for each claim whether it can be tested honestly with free local resources:
   - Yes: add a task with a deterministic check, a metric, an operator, an expected value, and a tolerance.
   - No (paid API, unavailable agent, third-party dataset): set `"testable": false` and give the reason. Add a `proposedTest` so someone with the resources can run it later.
4. Add the files to `benchmarks/lock.json` with SHA-256 hashes.
5. Run the benchmark, run `verify`, commit both result files.

## Honest test rules

- A check must pass for the right reason. It tests the claim, not the skill's presence.
- Do not count a failed agent call (model down, crash) as a failed claim. The harness reports those as `untestable`.
- If a claim names a number, use that number as `expected`. Do not move it after seeing the result.
- Say in the manifest when the test is weaker than the claim (for example a synthetic fixture instead of the original dataset, or words instead of model tokens).

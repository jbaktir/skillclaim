# Notes for agents working on this repo

- This repo is PUBLIC. GitHub Actions is allowed here and is the CI.
- Never add, enable or trigger GitHub Actions in a PRIVATE repo. Private repos use Joe's local gate on the box.
- No Codex. No paid models. Free resources only.
- skillclaim tests the public claims of third-party agent skills. Copy claims word for word with a link and the date read. Never invent or paraphrase a claim.
- Third-party skills are fetched by pinned commit SHA into `.skillclaim-cache/` (gitignored). Never vendor them.
- A claim that fails its test is reported as `not supported`. A claim that cannot be tested here is `untestable` with a reason. A failed agent call (model down, crash) is `untestable`, never `not supported`.
- No LLM judge, no telemetry, no network calls except the configured agent/model and the pinned skill fetch in `benchmark`.
- Every change runs `bash scripts/gate.sh` before a commit.
- Results are repeatable: pinned skill SHA, pinned model/agent, fixed seed, temperature 0 where possible, environment block in every results file. Commit raw results JSON with the human summary. `skillclaim verify results/<file>` must pass.
- Commit and push to main in small commits. Do not publish to npm.
- Python, if ever added: absolute imports, no type hints.

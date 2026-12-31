# Notes for agents working on this repo

- This repo is PUBLIC. GitHub Actions is allowed here and is the CI.
- Never add, enable or trigger GitHub Actions in a PRIVATE repo. Private repos use Joe's local gate on the box.
- No Codex. No paid models. Free resources only.
- Keep v0.1 small. No LLM judge, no telemetry, no network calls except the agent the user configures.
- Every change runs `bash scripts/gate.sh` before a commit.
- Python, if ever added: absolute imports, no type hints.

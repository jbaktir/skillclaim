# Agent notes for skillclaim

- skillclaim tests the public claims of third-party agent skills in a public repo. Claims are quoted word for word with a source link and the date read; never invent or paraphrase a claim.
- Gate: `bash scripts/gate.sh` (or `npm run gate`). CI calls this same script. Run it before every commit.
- Skills are fetched at their pinned commit into `.skillclaim-cache/` and never vendored. Results JSON is committed and `node dist/cli.js verify <file>` must pass.
- Null results stay in: `not_supported` and `untestable` (with a reason) are reported as they are. A failed agent call is `untestable`, never `not_supported`.
- No LLM judge, no telemetry, no paid models. Network calls only go to the configured agent/model and the pinned skill fetch.
- Optional manifest `run` values have defaults in `src/config.ts` and a table in README; a bad value warns once and falls back.
- Commit and push to main in small commits. Do not publish to npm.

## Going-forward rules (public repos)

- Small commits over time; one concern per commit.
- Avoid same-day multi-repo bursts when possible.
- Every public number needs a reproducible command in the repo.
- No personal data in public repos; run the gate check before commit.
- README first screen has what it is, a quickstart, and the honest limits link.

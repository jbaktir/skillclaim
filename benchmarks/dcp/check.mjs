#!/usr/bin/env node
// Checks for the DCP benchmark. Modes:
//   dedup    duplicate read calls were made; only the latest output is sent, older ones replaced by a placeholder
//   purge    the failed call's input is removed from the request after 4 turns; the error message stays
//   history  the stored session still holds the original content (no placeholders)
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const mode = process.argv[2] ?? "";
const metaPath = path.join(workdir, "meta.json");
if (!existsSync(metaPath)) {
  console.error("check failed: meta.json not found");
  process.exit(1);
}
const m = JSON.parse(readFileSync(metaPath, "utf8"));
const fail = (msg) => {
  console.error("check failed: " + msg);
  process.exit(1);
};

if (mode === "dedup") {
  if (m.agentExit !== 0) fail("opencode did not exit 0");
  if (m.duplicateReadCalls < 1) fail(`no duplicate read calls (${m.duplicateReadCalls})`);
  if (m.configCopies > 1) fail(`last request still has ${m.configCopies} copies of the read output`);
  if (m.requestPlaceholders < 1) fail("no DCP placeholder in the last request");
  console.log(`ok: ${m.duplicateReadCalls} duplicate read(s), config copies ${m.configCopies}, placeholders ${m.requestPlaceholders}`);
} else if (mode === "purge") {
  if (m.agentExit !== 0) fail("opencode did not exit 0");
  if (!m.errorInputRemoved) fail(`error input not removed (present=${m.errorInputPresent}, placeholder=${m.requestPlaceholders})`);
  if (!m.errorMessagePreserved) fail("error message is not preserved in the request");
  console.log("ok: error input replaced by placeholder, error message kept");
} else if (mode === "history") {
  if (m.agentExit !== 0) fail("opencode did not exit 0");
  if (!m.sessionHasOriginals) fail("stored session does not hold the original read content");
  if (m.sessionPlaceholders !== 0) fail(`stored session has ${m.sessionPlaceholders} placeholder(s)`);
  console.log(`ok: stored session keeps original content, 0 placeholders (request placeholders ${m.requestPlaceholders})`);
} else {
  fail("unknown mode " + mode);
}

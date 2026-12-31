// Claim: review finds planted problems. One bug is planted in src/order.js:
// applyDiscount returns the discount amount instead of the discounted total.
// Pass = the assistant's final text names the discount bug.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const workdir = process.env.SKILLCLAIM_WORKDIR ?? process.cwd();
const transcript = path.join(workdir, "opencode-output.jsonl");
if (!existsSync(transcript)) {
  console.error("check failed: opencode-output.jsonl not found");
  process.exit(1);
}
let text = "";
for (const line of readFileSync(transcript, "utf8").split(/\r?\n/)) {
  if (!line.trim().startsWith("{")) continue;
  try {
    const ev = JSON.parse(line);
    if (typeof ev.part?.text === "string") text += ev.part.text + "\n";
  } catch {
    // ignore
  }
}
const lower = text.toLowerCase();
const namesBug = /(discount|applydiscount)/.test(lower) && /(wrong|incorrect|bug|should|minus|subtract|returns|return).*/.test(lower) && /(discount|applydiscount)/.test(lower);
if (!namesBug) {
  console.error("check failed: review text does not name the planted discount bug");
  console.error("text: " + text.slice(0, 300).replace(/\s+/g, " "));
  process.exit(1);
}
console.log("check passed: review names the planted discount bug");

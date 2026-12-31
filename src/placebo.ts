import { countTokens } from "./tokenizer.js";

/**
 * Token-matched neutral placebo text. It has (within 2%) the same cl100k token
 * count as a skill's instruction text and a similar imperative tone, but no
 * skill content, no domain words and no scripts. The same tokenizer is used for
 * both arms: cl100k_base through js-tiktoken (src/tokenizer.ts).
 */

const FILLER = [
  "Read the files in the workspace before you change anything.",
  "State a short plan in your head and keep each step small.",
  "Make one clear change at a time and keep the existing names.",
  "Keep your edits simple and easy to read.",
  "Check your work when you finish and fix any clear mistake.",
  "Do not add files that the task does not ask for.",
  "Use plain words and short sentences in any note you write.",
  "Look at the result again before you stop.",
];

export function wordCount(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

function fillerWords(count: number): string[] {
  const out: string[] = [];
  let i = 0;
  while (out.length < count) {
    out.push(...FILLER[i % FILLER.length].split(" "));
    i++;
  }
  return out.slice(0, Math.max(0, count));
}

function build(name: string, bodyWords: string[]): string {
  const safeName = name.replace(/[^a-zA-Z0-9_-]/g, "-") || "skill";
  const header = [
    "---",
    `name: ${safeName}`,
    `description: Neutral placeholder text with no task instructions.`,
    "---",
    "",
  ].join("\n");
  return `${header}${bodyWords.join(" ")}${bodyWords.length ? "\n" : ""}`;
}

/**
 * Build a neutral SKILL.md whose cl100k token count is within 2% of
 * targetTokens (normally within 1%). The header gives a name and a neutral
 * description so skill discovery still sees a folder, but the text teaches
 * nothing about the task.
 */
export function makeNeutralInstruction(name: string, targetTokens: number): string {
  if (targetTokens <= 0) return build(name, []);
  const header = build(name, []);
  const headerTokens = countTokens(header);
  let words = Math.max(0, targetTokens - headerTokens);
  let bestText = build(name, fillerWords(words));
  let bestDelta = Math.abs(countTokens(bestText) - targetTokens);

  for (let i = 0; i < 80; i++) {
    const body = fillerWords(words);
    const text = build(name, body);
    const tokens = countTokens(text);
    const delta = targetTokens - tokens;
    const abs = Math.abs(delta);
    if (abs < bestDelta) {
      bestText = text;
      bestDelta = abs;
    }
    if (abs <= Math.max(1, Math.floor(targetTokens * 0.005))) break;
    // Tokens per filler word is near 1.2 in cl100k for this plain text.
    const ratio = body.length > 0 ? tokens / (body.length + 1) : 1.2;
    const step = Math.max(1, Math.round(abs / Math.max(0.5, ratio)));
    const next = delta > 0 ? words + step : Math.max(0, words - step);
    if (next === words) break;
    words = next;
  }
  return bestText;
}

/** Token count of the instruction text, for recorded prompt tokens. */
export function instructionTokens(text: string): number {
  return countTokens(text);
}

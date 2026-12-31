/**
 * Length-matched neutral placebo text. It has the same word count as a skill's
 * instruction text and a similar imperative tone, but no skill content, no
 * domain words and no scripts. Words are a neutral proxy for tokens, the same
 * count used by the headroom benchmark.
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

/**
 * Build a neutral SKILL.md with the same total word count as `targetWords`.
 * The header gives a name and a neutral description so skill discovery still
 * sees a folder, but the text teaches nothing about the task.
 */
export function makeNeutralInstruction(name: string, targetWords: number): string {
  const safeName = name.replace(/[^a-zA-Z0-9_-]/g, "-") || "skill";
  const header = [
    "---",
    `name: ${safeName}`,
    `description: Neutral placeholder text with no task instructions.`,
    "---",
    "",
  ].join("\n");
  const headerWords = wordCount(header);
  const bodyWords = fillerWords(targetWords - headerWords);
  const text = `${header}${bodyWords.join(" ")}\n`;
  return text;
}

/** Word count of the instruction text after trimming, for recorded prompt tokens. */
export function instructionWords(text: string): number {
  return wordCount(text);
}

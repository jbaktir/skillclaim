import { getEncoding, type Tiktoken } from "js-tiktoken";

/**
 * The harness tokenizer: cl100k_base through js-tiktoken. The same counter is
 * used to measure the skill instruction text and the length-matched placebo
 * filler, so both arms are matched on real tokens, not words.
 */
let encoder: Tiktoken | null = null;

function enc(): Tiktoken {
  if (encoder === null) encoder = getEncoding("cl100k_base");
  return encoder;
}

export function countTokens(text: string): number {
  if (text === "") return 0;
  return enc().encode(text).length;
}

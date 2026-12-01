// A code sample in the active language: its human words (comments, labels, strings shown on screen) are replaced by
// their translations; the code itself (names, syntax) stays. The words are t`` texts (tools/lang.mjs collects them).
import { locale } from "march";

/** `code` with each Turkish phrase of `words()` replaced by its translation (the longest first). Read it in a getter. */
export function codeIn(code: string, words: () => Record<string, string>): string {
  if (locale() === "tr") return code;
  let out = code;
  for (const [tr, x] of Object.entries(words()).sort((a, b) => b[0].length - a[0].length)) out = out.split(tr).join(x);
  return out;
}

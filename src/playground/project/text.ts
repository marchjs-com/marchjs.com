// One text for every position in layout: "project": a file's text as the editor holds it. A textarea (the code editor)
// turns "\r\n" into "\n", so a CRLF file read as it is would give TypeScript, search, problems and the outline other
// offsets than the editor's (one more per line): a picked symbol would select the wrong range. Every reader of a project
// file goes through `fromDisk` (LF, and the line ending it had), every writer through `toDisk` (its own ending back).
// Offsets are UTF-16 code units everywhere (JavaScript strings, TypeScript, the textarea): "İ" and "😀" count as they do
// in the editor. No imports: unit-tested on its own (test/project-text.test.js).

/** A file's line ending. */
export type Eol = "\n" | "\r\n";
/** A file's text as the editor holds it (LF) and the line ending to write it back with. */
export function fromDisk(raw: string): { text: string; eol: Eol } {
  const eol: Eol = raw.includes("\r\n") ? "\r\n" : "\n";
  return { text: raw.replace(/\r\n?/g, "\n"), eol };
}
/** The editor's text (LF) in the file's own line ending. */
export const toDisk = (text: string, eol: Eol): string => (eol === "\r\n" ? text.replace(/\r?\n/g, "\r\n") : text);
/** The range of a symbol's name: TypeScript gives where the name starts (or, for an unnamed `export default`, where the
 * declaration starts); the name itself is selected when it is there, else just the caret at the start. */
export function nameRange(text: string, at: number, name: string, end = text.length): { from: number; to: number } {
  if (text.startsWith(name, at)) return { from: at, to: at + name.length };
  const i = text.indexOf(name, at);
  return i >= 0 && i + name.length <= end ? { from: i, to: i + name.length } : { from: at, to: at };
}
/** The offset of a 1-based line (and column); the other way is problems-panel.tsx › lineColOf. */
export function offsetOf(text: string, line: number, col = 1): number {
  let at = 0;
  for (let l = 1; l < line; l++) { const i = text.indexOf("\n", at); if (i < 0) return text.length; at = i + 1; }
  return Math.min(text.length, at + col - 1);
}

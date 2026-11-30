// The line and column of an offset, in a module of its own: the project IDE uses it at start, the problems panel
// (problems-panel.tsx) loads later.
/** The line and column (1-based) of an offset in a text. */
export function lineColOf(text: string, at: number): { line: number; col: number } {
  let line = 1, start = 0
  for (let i = text.indexOf("\n"); i >= 0 && i < at; i = text.indexOf("\n", i + 1)) { line++; start = i + 1 }
  return { line, col: at - start + 1 }
}

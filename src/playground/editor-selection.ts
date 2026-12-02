// What MarchIDE reads from the code editor it does not own (AppUI's code plugin draws it): the selected text for the AI
// context, the caret's line for the preview outline, the selection for the project checks. The editor is March's
// SourceEditor; sourceEditorOf finds the running engine of the editor an element is in.
import { sourceEditorOf, type SourceEditorEngine } from "march/ui"

/** The selected text of an engine ("" when nothing is selected). */
function selected(ed: SourceEditorEngine): string {
  const sel = ed.getSelection(), r = sel.ranges[sel.main] ?? sel.ranges[0]
  if (!r || r.anchor === r.head) return ""
  return ed.doc.slice(Math.min(r.anchor, r.head), Math.max(r.anchor, r.head))
}

/** The text selected in the code editor that has the focus; undefined when none has it or nothing is selected. */
export function focusedSelection(): string | undefined {
  const ed = sourceEditorOf(document.activeElement)
  const s = ed ? selected(ed) : ""
  return s || undefined
}

/** The focused code editor's text and the caret's line (1-based); null when no code editor has the focus. */
export function focusedCaret(): { text: string; line: number } | null {
  const ed = sourceEditorOf(document.activeElement)
  return ed ? { text: ed.getValue(), line: ed.doc.lineAt(ed.mainRange.head) + 1 } : null
}

/** The selection of the editor on the page that holds exactly `text` (a file's buffer); null when none does. */
export function selectionIn(text: string): string | null {
  for (const el of document.querySelectorAll(".m-source-editor")) {
    const ed = sourceEditorOf(el)
    if (ed && ed.getValue() === text) return selected(ed)
  }
  return null
}

// The file-type editors of layout: "project" (march/editors): every built-in visual editor (.theme.json, .anim.json,
// .flow.json, .i18n.json, openapi.json, .env, .srt/.vtt/.lrc, .led.json, .chart.json, .mock.json, .editor.json and
// the form types) plus the project's own form editors: each *.editor.json of the project (march.editor/1) is a file
// type while it exists and parses, and changes as it is typed. Editors write through the file's buffer (dirty dot,
// Ctrl+S, conflicts and Source Control stay the IDE's); `</>` in an editor's bar switches to the code editor.
// "New file" knows the types: a name the types recognise starts with that type's starter text, and the explorer's
// "Türden yeni dosya" lists every starter.
import { signal, effect, untrack } from "march"
import { editorsPlugin, matcher, type FileTypeSpec } from "march/editors"
import { projectEditorTypes } from "march/editors/form"
import { builtinTypes } from "march/editors/types"
import { readText } from "march/fs"
import type { Project } from "./model.ts"

/** One "new file" entry of a type. */
export interface NewFileItem { title: string; name: string; group: string; description?: string; type: string }

/** The editors of a project: the AppUI plugin, starters for new files and the list of every starter. */
export function projectEditors(o: { project: () => Project | null; version?: () => unknown }) {
  // the project's *.editor.json texts: an open buffer's typed text over the disk's
  const sources = signal<Readonly<Record<string, string>>>({})
  let reading = 0
  effect(() => {
    const p = o.project()
    o.version?.()
    if (!p) { sources.set({}); return }
    p.version()
    const paths = p.paths().filter((e) => !e.dir && /\.editor\.json$/i.test(e.path)).map((e) => e.path)
    const typed: Record<string, string> = {}
    for (const path of paths) { const b = p.buffers.get(path); if (b) typed[path] = b.text() }
    const n = ++reading
    void Promise.all(paths.map(async (path) => [path, typed[path] ?? await readText(p.fs, path).catch(() => "")] as const)).then((list) => {
      if (n === reading) sources.set(Object.fromEntries(list))
    })
  })
  const own = projectEditorTypes(() => sources())
  const all = (): readonly FileTypeSpec<never>[] => [...builtinTypes, ...(own() as unknown as FileTypeSpec<never>[])]
  const tests = new WeakMap<FileTypeSpec<never>, (p: string) => boolean>()
  const opens = (t: FileTypeSpec<never>, path: string): boolean => { let f = tests.get(t); if (!f) { f = matcher(t.match); tests.set(t, f) } return f(path) }
  return {
    plugin: editorsPlugin(all, { id: "project.editors" }),
    /** Every starter, grouped as the types say. */
    newFiles: (): NewFileItem[] => all().flatMap((t) => (t.newFile ?? []).map((n) => ({ title: n.title, name: n.name, group: n.group ?? "Diğer", type: t.id, ...(n.description ?? t.description ? { description: n.description ?? t.description } : {}) }))),
    /** The starter text of a new file's name: the best type that opens it, its entry with the same ending. */
    starter: (path: string): string | undefined => {
      const name = path.slice(path.lastIndexOf("/") + 1).toLowerCase()
      const t = untrack(all).filter((x) => opens(x, path)).sort((a, b) => (b.priority ?? 10) - (a.priority ?? 10))[0]
      if (!t?.newFile?.length) return undefined
      const ext = (s: string) => s.slice(s.indexOf(".", 1))
      const entry = t.newFile.find((n) => n.name.toLowerCase() === name) ?? t.newFile.find((n) => name.endsWith(ext(n.name.toLowerCase()))) ?? t.newFile[0]!
      return entry.text()
    },
  }
}

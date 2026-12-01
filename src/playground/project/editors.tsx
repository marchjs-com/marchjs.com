// The file-type editors of layout: "project" (march/editors): every built-in visual editor (.theme.json, .anim.json,
// .flow.json, .i18n.json, openapi.json, .env, .srt/.vtt/.lrc, .led.json, .chart.json, .mock.json, .editor.json and
// the form types) plus the project's own form editors: each *.editor.json of the project (march.editor/1) is a file
// type while it exists and parses, and changes as it is typed. Editors write through the file's buffer (dirty dot,
// Ctrl+S, conflicts and Source Control stay the IDE's); `</>` in an editor's bar switches to the code editor.
// "New file" knows the types: a name the types recognise starts with that type's starter text, and the explorer's
// "Türden yeni dosya" lists every starter.
import { signal, effect, untrack, t } from "march"
import { editorsPlugin, matcher, type FileTypeSpec } from "march/editors"
import { projectEditorTypes } from "march/editors/form"
import { builtinTypes, usedNames, type CssPreviewService } from "march/editors/types"
import { definePlugin } from "march/app-ui"
import { readText } from "march/fs"
import type { Project } from "./model.ts"

/** One "new file" entry of a type. */
export interface NewFileItem { title: string; name: string; group: string; description?: string; type: string }

/** The editors of a project: the AppUI plugin, starters for new files and the list of every starter. */
export function projectEditors(o: { project: () => Project | null; version?: () => unknown; frame?: () => HTMLIFrameElement | null }) {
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
  // the class and id names the project's code uses (the .css editor's "unused selector" hints), read again a moment
  // after the project changes
  const names = signal<ReadonlySet<string>>(new Set())
  let namesTimer: ReturnType<typeof setTimeout> | undefined
  effect(() => {
    const p = o.project(); if (!p) return
    p.version()
    clearTimeout(namesTimer)
    namesTimer = setTimeout(() => { void p.sources().then((src) => names.set(usedNames(Object.entries(src).filter(([k]) => /\.(tsx?|jsx?|html?|md)$/.test(k)).map(([, v]) => v)))) }, 600)
  })
  // the live preview of a stylesheet: the build keeps every adopted sheet by its path (build.ts), so an edit replaces
  // that sheet's rules in the running page at once; hovering a rule outlines what it matches there
  let marks: HTMLElement[] = []
  const clearMarks = (): void => { for (const m of marks) m.remove(); marks = [] }
  const css: CssPreviewService = {
    update(path, text) {
      const w = o.frame?.()?.contentWindow as (Window & { __marchSheetsByPath?: Record<string, CSSStyleSheet> }) | null | undefined
      const sheet = w?.__marchSheetsByPath?.[path.replace(/^\//, "")]
      try { sheet?.replaceSync(text) } catch { /* a half-typed sheet: the last good rules stay until it parses */ }
    },
    highlight(selector) {
      clearMarks()
      const d = o.frame?.()?.contentDocument
      if (!selector || !d?.body) return
      let found: Element[] = []
      try { found = [...d.querySelectorAll(selector.replace(/::?(before|after|placeholder|marker|selection)/g, "").replace(/:(hover|focus|focus-visible|active)/g, "") || "*")].slice(0, 60) } catch { return }
      for (const el of found) {
        const r = el.getBoundingClientRect(), m = d.createElement("div")
        m.setAttribute("data-march-css-mark", "")
        m.setAttribute("aria-hidden", "true")
        // placed through the CSSOM (the CSP refuses style="")
        for (const [k, v] of Object.entries({ position: "fixed", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, outline: "2px solid #f2801f", "outline-offset": "1px", background: "rgb(242 128 31 / .08)", "border-radius": "3px", "pointer-events": "none", "z-index": "2147483647" })) m.style.setProperty(k, v)
        d.body.appendChild(m); marks.push(m)
      }
    },
    names: () => names(),
  }
  return {
    plugin: editorsPlugin(all, { id: "project.editors" }),
    /** The "css-preview" service for the .css editor. */
    preview: definePlugin({ id: "project.css-preview", title: "CSS önizleme", activate(ctx) { ctx.provide("css-preview", css); ctx.onDispose(clearMarks) } }),
    /** Every starter, grouped as the types say. */
    newFiles: (): NewFileItem[] => all().flatMap((ft) => (ft.newFile ?? []).map((n) => ({ title: n.title, name: n.name, group: n.group ?? t`Diğer`, type: ft.id, ...(n.description ?? ft.description ? { description: n.description ?? ft.description } : {}) }))),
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

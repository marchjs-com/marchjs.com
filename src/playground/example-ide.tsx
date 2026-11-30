// MarchIDE's "example" layout (ide.json › layout: "example"): the component layout's own workspace (AppUI's dock, its code
// editor with March's suggestions, its preview pane and toolbar) with only two panels: the preview and the files. It fits
// the box it is put in, never the whole page, and several can sit on one page (each has its own files, build and frame).
// The code in the tabs is the code that runs: the entry file is built by MarchIDE's builder (esbuild + the March compiler,
// in the browser) and drawn by the preview runtime in a frame of its own (playground/preview.html); an edit draws again.
// The tools and the frame load only once the example comes into view.
import "./example-ide.css";
import { signal, effect, untrack, onCleanup, locale } from "march";
import { appUrl } from "march/base";
import { AppUI, AppPreview, codeEditorPlugin, marchLanguagePlugin, row, tabs, type AppPanel, type Preset, type MarchCatalog } from "march/app-ui";
import { fileText, monitor } from "march/icons";
import { createBuilder } from "./build.ts";
import type { IdeLayout } from "./ide.ts";

export interface ExampleFile { name: string; code: string }
type Runtime = { run(code: string, el: HTMLElement): Promise<string[]>; stop(): void }
type Frame = { r: Runtime; root: HTMLElement; win: Window & typeof globalThis }

const ext = (name: string): string => name.slice(name.lastIndexOf(".") + 1).toLowerCase()
/** Files the builder takes (the rest, an index.html or a stylesheet, are shown only). */
const builds = (name: string): boolean => ["tsx", "ts", "jsx", "js"].includes(ext(name))
// March's API index for the editor's suggestions (as on a component page): fetched once per language
const indexP = new Map<string, Promise<MarchCatalog>>()
const catalog = (): Promise<MarchCatalog> => {
  const lang = untrack(locale) === "en" ? "en" : "tr"
  let p = indexP.get(lang)
  if (!p) indexP.set(lang, (p = fetch(appUrl(`api/index.${lang}.json`)).then((r) => r.json() as Promise<MarchCatalog>)))
  return p
}
let seq = 0
// one builder for every example on the page: esbuild starts once per page (a second start fails), and each example builds
// its own entry, so the builds of two examples never cancel each other
let lastError = ""
// the first error of a build is the one worth showing (the last line is only the summary: "1 hata")
const builder = createBuilder((text, tone) => { if (tone === "error" && !lastError) lastError = text.replace(/^\[[^\]]*\]\s*/, "").replace(/^✖\s*/, "") })

/** `entry`: the file whose exported components the preview draws (default: the first one the builder takes). */
export function ExampleIde(props: { files: readonly ExampleFile[]; entry?: string; label: string }) {
  const n = ++seq
  const texts = new Map(props.files.map((f) => [f.name, signal(f.code)] as const))
  const entry = props.entry ?? props.files.find((f) => builds(f.name))?.name ?? ""
  const status = signal<{ text: string; error?: boolean } | null>({ text: "Derleniyor…" })
  // the preview frame, in the preview pane's host once the pane is drawn
  const host = signal<HTMLElement | null>(null)
  let runtime: Promise<Frame> | null = null
  const loadRuntime = (el: HTMLElement): Promise<Frame> => (runtime ??= new Promise((done) => {
    const frame = document.createElement("iframe")
    frame.className = "sc-pv-frame"
    frame.title = `${props.label}: önizleme`
    frame.src = appUrl("playground/preview.html")
    const look = (): void => {
      const win = frame.contentWindow as (Window & { __marchRuntime?: Runtime }) | null
      const root = win?.document.querySelector<HTMLElement>(".sc-pv-root")
      if (win?.__marchRuntime && root) done({ r: win.__marchRuntime, root, win: win as Window & typeof globalThis }); else setTimeout(look, 40)
    }
    frame.addEventListener("load", look, { once: true })
    el.append(frame)
  }))
  let timer: ReturnType<typeof setTimeout> | undefined, alive = true
  const seen = signal(false)
  onCleanup(() => { alive = false; clearTimeout(timer); void runtime?.then(({ r }) => r.stop()) })
  const draw = async (): Promise<void> => {
    const el = host.peek()
    if (!el) return
    const files = Object.fromEntries([...texts].filter(([name]) => builds(name)).map(([name, text]) => [name, text.peek()]))
    lastError = ""
    status.set({ text: "Derleniyor…" })
    const built = await builder.build(files, entry)
    if (!alive) return // the example is gone
    if (!built) { if (lastError) status.set({ text: lastError, error: true }); return } // a newer edit is on its way, or the tools failed
    if (!built.ok) { status.set({ text: lastError || "Derleme hatası", error: true }); return }
    const { r, root, win } = await loadRuntime(el)
    styles(win)
    try { await r.run(built.code, root); status.set(null) }
    catch (e) { status.set({ text: String((e as Error)?.message ?? e), error: true }) }
  }
  // the .css files: one stylesheet in the frame (constructed: no <style> element, so the page's CSP allows it), its text
  // the files' texts in order; a stylesheet edit applies at once, without a build
  let sheet: CSSStyleSheet | null = null
  const cssText = (): string => [...texts].filter(([name]) => ext(name) === "css").map(([, t]) => t()).join("\n")
  const styles = (win: Window & typeof globalThis): void => {
    const doc = win.document
    if (!sheet) { sheet = new win.CSSStyleSheet(); doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet] }
    sheet.replaceSync(untrack(cssText))
  }
  effect(() => { const css = cssText(); if (sheet) sheet.replaceSync(css) })
  // every edit draws again, a moment after the typing stops; nothing loads before the example is in view
  effect(() => {
    for (const [name, t] of texts) if (ext(name) !== "css") t()
    if (!seen() || !host()) return
    clearTimeout(timer)
    timer = setTimeout(() => void draw(), 350)
  })

  const ids = props.files.map((_, i) => `ex${n}-f${i}`), pv = `ex${n}-preview`
  const panels: AppPanel[] = [
    ...props.files.map((f, i): AppPanel => {
      const text = texts.get(f.name)!
      return { id: ids[i]!, title: f.name, icon: fileText, file: { path: f.name, text, set: (v: string) => text.set(v) } }
    }),
    { id: pv, title: "Önizleme", icon: monitor, content: () => <AppPreview toolbar={{ theme: true, mode: true, fullscreen: true }} label={`${props.label}: önizleme`}>
      <div class="ex-host" ref={(el: HTMLElement) => host.set(el)} />
      {() => { const s = status(); return s ? <p class={s.error ? "ex-status is-error" : "ex-status"} role={s.error ? "alert" : "status"}>{s.text}</p> : null }}
    </AppPreview> },
  ]
  const presets: Record<string, Preset> = { main: { title: props.label, tree: () => row([0.45, tabs([pv])], [0.55, tabs(ids)]) } }
  const plugins = [codeEditorPlugin({ save: () => void draw() }), marchLanguagePlugin({ catalog })]
  // until the example nears the screen it is a light stand-in of the same size (the preview area, the files' names and the
  // first file's text): a page with several examples opens without drawing their workspaces at once
  const live = signal(false)
  const placeholder = <div class="ex-ph" aria-hidden="true">
    <div class="ex-ph-pv"><span>Önizleme</span></div>
    <div class="ex-ph-code">
      <div class="ex-ph-tabs">{props.files.map((f) => <span>{f.name}</span>)}</div>
      <pre>{props.files[0]?.code ?? ""}</pre>
    </div>
  </div>
  const box = (<div class="ex-ide" role="group" aria-label={props.label}>
    {() => (live() ? untrack(() => <AppUI bar={false} layoutMenu={false} panels={panels} presets={presets} plugins={plugins} label={props.label} narrowTabs="bottom" />) : placeholder)}
  </div>) as HTMLElement
  // the workspace comes in a free moment, never in the middle of the page's own first frames
  const later = (fn: () => void): void => { const g = globalThis as typeof globalThis & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }; if (g.requestIdleCallback) g.requestIdleCallback(fn, { timeout: 800 }); else setTimeout(fn, 60) }
  const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) { io.disconnect(); later(() => { if (!alive) return; live.set(true); seen.set(true) }) } }, { rootMargin: "300px" })
  queueMicrotask(() => io.observe(box))
  onCleanup(() => io.disconnect())
  return box
}

/** The layout for an ide.json (layout: "example"): its sources as the files, the first one MarchIDE builds as the entry. */
const ExampleLayout: IdeLayout = (props) => {
  const ide = untrack(props.ide)
  queueMicrotask(() => props.ready?.(untrack(props.id)))
  return <ExampleIde files={ide.sources.map((s) => ({ name: s.name, code: s.code }))} label={ide.description ?? "Örnek"} />
}
export default ExampleLayout

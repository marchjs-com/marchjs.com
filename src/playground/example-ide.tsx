// MarchIDE's "example" layout (ide.json › layout: "example"): an example as a small IDE that fits the box it is put in,
// never a whole page. Only the files' tabs (editable, in colour) and the preview, nothing else. The code shown is the
// code that runs: the entry file is built by MarchIDE's builder (esbuild + the March compiler, in the browser) and drawn
// by the preview runtime in a frame of its own (playground/preview.html), as on a component page; an edit draws again.
// The tools and the frame load only once the example comes into view.
import "./example-ide.css";
import { signal, effect, untrack, onCleanup } from "march";
import { Tabs, CodeEditor } from "march/ui";
import { appUrl } from "march/base";
import { createBuilder } from "./build.ts";
import type { IdeLayout } from "./ide.ts";

export interface ExampleFile { name: string; code: string }
type Runtime = { run(code: string, el: HTMLElement): Promise<string[]>; stop(): void }

const ext = (name: string): string => name.slice(name.lastIndexOf(".") + 1).toLowerCase()
/** Files the builder takes (the rest, an index.html or a stylesheet, are shown only). */
const builds = (name: string): boolean => ["tsx", "ts", "jsx", "js"].includes(ext(name))

/** `entry`: the file whose exported components the preview draws (default: the first one the builder takes). */
export function ExampleIde(props: { files: readonly ExampleFile[]; entry?: string; label: string }) {
  const texts = new Map(props.files.map((f) => [f.name, signal(f.code)] as const))
  const entry = props.entry ?? props.files.find((f) => builds(f.name))?.name ?? ""
  const status = signal<{ text: string; error?: boolean } | null>({ text: "Önizleme hazırlanıyor…" })
  let lastError = ""
  const builder = createBuilder((text, tone) => { if (tone === "error") lastError = text.replace(/^\[[^\]]*\]\s*/, "") })
  const host = (<div class="ex-preview" />) as HTMLElement
  let runtime: Promise<{ r: Runtime; root: HTMLElement }> | null = null
  const loadRuntime = (): Promise<{ r: Runtime; root: HTMLElement }> => (runtime ??= new Promise((done) => {
    const frame = document.createElement("iframe")
    frame.className = "ex-frame"
    frame.title = `${props.label}: önizleme`
    frame.src = appUrl("playground/preview.html")
    const look = (): void => {
      const win = frame.contentWindow as (Window & { __marchRuntime?: Runtime }) | null
      const root = win?.document.querySelector<HTMLElement>(".sc-pv-root")
      if (win?.__marchRuntime && root) done({ r: win.__marchRuntime, root }); else setTimeout(look, 40)
    }
    frame.addEventListener("load", look, { once: true })
    host.append(frame)
  }))
  let timer: ReturnType<typeof setTimeout> | undefined, seen = false, alive = true
  onCleanup(() => { alive = false; clearTimeout(timer) })
  const draw = async (): Promise<void> => {
    const files = Object.fromEntries([...texts].filter(([name]) => builds(name)).map(([name, text]) => [name, text.peek()]))
    lastError = ""
    const built = await builder.build(files, entry)
    if (!built || !alive) return // a newer edit is on its way, or the example is gone
    if (!built.ok) { status.set({ text: lastError || "Derleme hatası", error: true }); return }
    const { r, root } = await loadRuntime()
    try { await r.run(built.code, root); status.set(null) }
    catch (e) { status.set({ text: String((e as Error)?.message ?? e), error: true }) }
  }
  // every edit draws again, a moment after the typing stops; nothing loads before the example is in view
  effect(() => {
    for (const t of texts.values()) t()
    if (!untrack(() => seen)) return
    clearTimeout(timer)
    timer = setTimeout(() => void draw(), 350)
  })
  const box = (<div class="ex-ide" role="group" aria-label={props.label}>
    <div class="ex-code">
      <Tabs label={`${props.label}: dosyalar`} tabs={props.files.map((f) => ({ id: f.name, label: f.name, content: () => {
        const text = texts.get(f.name)!
        return <CodeEditor value={text()} onChange={(v: string) => text.set(v)} lang={ext(f.name)} message={false} aria-label={f.name} />
      } }))} />
    </div>
    <div class="ex-side">
      {host}
      {() => { const s = status(); return s ? <p class={s.error ? "ex-status is-error" : "ex-status"} role={s.error ? "alert" : "status"}>{s.text}</p> : null }}
    </div>
  </div>) as HTMLElement
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return
    io.disconnect()
    seen = true
    void draw()
  }, { rootMargin: "200px" })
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

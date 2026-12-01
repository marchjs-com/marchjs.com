// MarchIDE's "project" layout: a whole March Project (many files, folders, a manifest) as a developer works on it.
// The files live on a march/fs FileSystem (project/model.ts): the example's copy in this browser (IndexedDB), a folder
// on the user's disk, an imported zip or a new project. Around them: the activity bar (Explorer, Search, Source Control
// from march/git, Outline), editor tabs (a preview tab the next file replaces, pinned tabs, dirty dots, groups side by
// side: drag a tab to a side, or "Yanda aç"), viewers by file type (image, video, audio, PDF, Markdown, hex), the app
// running in the preview (its entry's default export, built on every save), Problems, Output, a Terminal over the
// project's files, Ctrl+P (files), Ctrl+Shift+F (search and replace), Ctrl+Shift+O (symbols), the status bar, and the
// project menu (open a folder, import / export a zip, new project, recent projects, share).
import "./project.css"
import { h, signal, computed, effect, untrack, batch, onCleanup, createRoot, t } from "march"
import { appUrl } from "march/base"
import { IconButton, Button, Menu, Spinner, Alert, Empty, CodeView, Terminal, toast, confirm, prompt, openDialog, colorThemes, type TerminalApi, type MenuItem } from "march/ui"
import { AppUI, AppPreview, definePlugin, vaultPlugin, aiPlugin, type AiService, codeEditorPlugin, marchLanguagePlugin, typeScriptPlugin, movePanel, groupOf, row, col, tabs, type AppKit, type AppPanel, type AppFile, type DockApi, type Preset, type CodeProblem, type TypeScriptService, type MarchCatalog } from "march/app-ui"
import { ActivityBar } from "march/components/navigation/activity-bar"
import { StatusBar, type StatusItem } from "march/components/layout/status-bar"
import { Icon, globe, layers as layoutIcon, files as filesIcon, search as searchIcon, gitBranch, list as listIcon, monitor, alertTriangle, terminal as terminalIcon, fileText, save, play, folder, packageBox, download, upload, plus, history, link, pin, refresh, server as hardDrive, database, x as xIcon, zap, rotateCcw } from "march/icons"
import { relative, basename, dirname, extname, isInside, readText, join, type FileSystem } from "march/fs"
import { hotkeys } from "march/managers"
import { createBuilder, type BuildResult } from "../build.ts"
import type { LangStore, LangSet, Languages } from "../languages.tsx"
import type { IdeProblem } from "../problems-panel.tsx"
import { lineColOf } from "../line-col.ts"
import type { PickItem } from "../quick-pick.tsx"
import { idle } from "../idle.ts"
import type { IdeJson } from "../ide.ts"
import { nameRange, offsetOf } from "../project/text.ts"
import { readLf, openProject, readRecents, reopen, forgetRecent, starter, isBinaryPath, type Project, type ProjectOrigin, type Buffer } from "../project/model.ts"
import { Explorer } from "../project/explorer.tsx"
import { viewersPlugin, TEXT } from "../project/file-types.tsx"
import { projectEditors } from "../project/editors.tsx"
import { late, lateView } from "../project/late.tsx"
import { kindOf } from "../project/file-icons.ts"
import { createPreviewHost, createConsole, createRunErrors, CaptureTools, ConsoleTools, buildModeSignal, PREVIEW_TOOLBAR, previewScope, stamp, type Tone } from "../preview-host.tsx"
import { activities, scm, type ProjectContext } from "../project/types.ts"
import { installScm } from "../project/scm.tsx"

const toastError = (msg: string): void => { toast(msg, { kind: "danger" }) }

// ------------------------------------------------------------------------------------------------- the project
const project = signal<Project | null>(null)
const opening = signal<string | null>(null)
const openError = signal("")
/** The file in front (an editor tab's path). */
const active = signal<string | null>(null)
/** Open editor tabs, in order: pinned first; `preview` is the one the next single click replaces. */
const open = signal<readonly { path: string; pinned?: boolean; preview?: boolean }[]>([])
const follow = signal(true)
const bufVersion = signal(0)
// the file-type editors (march/editors): built-in ones and the project's own *.editor.json form editors
const editors = createRoot(() => projectEditors({ project: () => project(), version: () => bufVersion(), frame: () => host.frame() }))
/** Where each file's caret goes next (a problem, a search hit, a symbol). */
const goTo = signal<Record<string, { from: number; to?: number }>>({})
let dock: DockApi | undefined, kit: AppKit | undefined
let tsSvc: TypeScriptService | null = null
const kitReady = signal(0)

const panelId = (path: string): string => `f:${path}`
const pathOf = (id: string): string | null => (id.startsWith("f:") ? id.slice(2) : null)

// ------------------------------------------------------------------------------------------------- output and build
// the Console, the preview frame, the run-error box and the preview toolbar are the ones every workspace shares
// (preview-host.tsx): the build's steps and the app's console.log / warn / error land in Çıktı
const ideConsole = createConsole({ onUncaught: (e) => runErrors.show(e) })
const print = (text: string, tone?: Tone): void => ideConsole.print(text, tone)
const builder = createBuilder((text, tone) => print(text, tone))
const building = signal(false)
const lastBuildOk = signal<boolean | null>(null)
const autoRun = signal(true)
/** The last good build's source map (an error's place in the project's files). */
let lastMap: string | undefined
/** The last good build (its texts are the project's default language; "Son derlemeyi göster" shows its files). */
const lastBuild = signal<BuildResult | null>(null)
let aiSvc: AiService | null = null
// the project's languages (languages.tsx, shared with layout: component): its own files, lang/<code>.json, so they go
// with the project (zip, git); the default is every text the last build found across the project's files
const langStore: LangStore = {
  read: async () => {
    const p = untrack(project), out: LangSet = {}
    if (!p) return out
    for (const e of await p.fs.readdir("/lang").catch(() => [])) {
      const m = /^([a-z]{2,3}(?:-[a-z0-9]{2,8})*)\.json$/.exec(e.name)
      if (m) { try { out[m[1]!] = JSON.parse(await readText(p.fs, `/lang/${e.name}`)) as Record<string, string> } catch { /* a half-written file: left out */ } }
    }
    return out
  },
  write: async (v) => {
    const p = untrack(project)
    if (!p) return
    const had = await p.fs.readdir("/lang").catch(() => [])
    for (const e of had) if (/\.json$/.test(e.name) && !(e.name.slice(0, -5) in v)) await p.fs.rm(`/lang/${e.name}`)
    for (const [code, texts] of Object.entries(v)) await p.fs.writeFile(`/lang/${code}.json`, JSON.stringify(texts, null, 2) + "\n")
  },
}
// the languages (languages.tsx) come with the late panels, when the page is idle after opening or when a language
// view opens; the preview's language is the layout's own signal, so the picker works before that
const previewLang = signal("")
const langsSig = signal<Languages | null>(null)
const langsOf = (m: Awaited<ReturnType<typeof late>>): Languages => untrack(langsSig) ?? (langsSig.set(m.createLanguages({ store: langStore, texts: () => lastBuild()?.texts ?? [], key: () => project()?.key ?? "", title: () => project()?.title() ?? "",
  print: (text, tone) => print(`[${stamp()}] ${text}`, tone), ai: () => aiSvc, previewLang })), untrack(langsSig)!)
const langFile = (code: string): Record<string, string> | null => langsSig()?.langFile(code) ?? null
const runErrors = createRunErrors({ map: () => lastMap, has: (f) => !!untrack(project)?.paths().some((e) => e.path === "/" + f), go: (f, line) => void openFile("/" + f, { line }) })
const drawn = signal(false)
let lastCode = ""
/** The last bundle drawn (the design view's canvas runs the same). */
const builtCode = signal("")
const host = createPreviewHost({
  title: t`Uygulama önizlemesi`, allow: "microphone; camera; clipboard-write", idle: 0,
  onReady: (r) => r.onConsole(ideConsole.show),
  onReload: () => { if (lastCode) void draw(lastCode) },
})
const draw = async (code: string): Promise<void> => {
  lastCode = code
  runErrors.clear()
  const t0 = performance.now()
  try {
    const r = await host.runtime(), root = host.root()
    if (code !== lastCode || !root) return
    const name = await r.runApp(code, root)
    // the preview's language (lang/<code>.json): its texts over the code's own
    const lang = untrack(previewLang)
    r.setLanguage(lang || null, lang ? untrack(() => langFile(lang)) : null)
    drawn.set(true)
    builtCode.set(code)
    print(`[${stamp()}] ` + t`Önizleme çizildi (${name}) · ${Math.round(performance.now() - t0)} ms`, "success")
  } catch (e) {
    runErrors.show(e)
    print(`[${stamp()}] ` + t`✖ Çalışma hatası: ${String((e as Error)?.message ?? e)}`, "error")
  }
}
/** Builds the project from its entry (saved files; `typed`: what is in the editors) and draws it in the preview. */
const buildNow = async (typed = false): Promise<void> => {
  const p = untrack(project)
  if (!p) return
  const entry = (untrack(p.manifest)?.entry ?? "src/main.tsx").replace(/^\.?\//, "")
  building.set(true)
  try {
    const files = await p.sources({ typed })
    if (!(entry in files)) { print(`[${stamp()}] ` + t`✖ Giriş dosyası yok: ${entry} (march.project.json › entry)`, "error"); lastBuildOk.set(false); return }
    lastInputs = { files, entry }
    const r = await builder.build(files, entry, { release: untrack(buildMode.mode) === "release", packages: untrack(deps) })
    if (!r) return
    lastBuildOk.set(r.ok)
    if (r.ok) { lastMap = r.map; lastBuild.set(r); await draw(r.code) }
  } finally { building.set(false) }
}
let buildTimer: ReturnType<typeof setTimeout> | undefined
const scheduleBuild = (ms = 300): void => { clearTimeout(buildTimer); buildTimer = setTimeout(() => void buildNow(), ms) }
// the project's third-party packages (march.project.json › dependencies): into the bundle; the Paketler panel and the
// packages' types (packages-panel.tsx) come with the late panels, loaded as soon as a project has a package
const deps = computed((): Readonly<Record<string, string>> => project()?.manifest()?.dependencies ?? {})
type Packages = ReturnType<Awaited<ReturnType<typeof late>>["createPackages"]>
let pkgs: Packages | null = null
const packagesOf = (m: Awaited<ReturnType<typeof late>>): Packages => (pkgs ??= m.createPackages({ project: () => project(), inputs: () => lastBuild()?.inputs, ts: () => (kitReady(), tsSvc), changed: () => scheduleBuild(50) }))
const packages = async (): Promise<Packages> => packagesOf(await late())
effect(() => { if (Object.keys(deps()).length) void packages() })

// ------------------------------------------------------------------------------------------------- problems
const problemsBy = signal<Record<string, readonly IdeProblem[]>>({})
const setProblems = (path: string, list: readonly CodeProblem[], text: string): void => {
  const rows = list.map((p): IdeProblem => ({ file: path, from: p.from, to: p.to, ...lineColOf(text, p.from), message: p.message, error: p.error, code: p.code }))
  const cur = problemsBy.peek()
  if (!rows.length && !cur[path]) return
  const next = { ...cur }
  if (rows.length) next[path] = rows; else delete next[path]
  problemsBy.set(next)
}
const allProblems = computed(() => Object.values(problemsBy()).flat())
const problemCounts = computed(() => {
  const m = new Map<string, { errors: number; warnings: number }>()
  for (const p of allProblems()) { const c = m.get(p.file) ?? { errors: 0, warnings: 0 }; if (p.error) c.errors++; else c.warnings++; m.set(p.file, c) }
  return m as ReadonlyMap<string, { errors: number; warnings: number }>
})

// ------------------------------------------------------------------------------------------------- editor tabs
const files = new Map<string, AppFile>()
const fileOf = (b: Buffer): AppFile => {
  let f = files.get(b.path)
  if (!f) { f = { path: b.path, text: () => b.text(), set: (t: string) => { b.text.set(t); promote(b.path) } }; files.set(b.path, f) }
  return f
}
/** An edit keeps a preview tab. */
const promote = (path: string): void => {
  const list = open.peek(), at = list.findIndex((t) => t.path === path)
  if (at >= 0 && list[at]!.preview) open.set(list.map((t, i) => (i === at ? { path: t.path, ...(t.pinned ? { pinned: true } : {}) } : t)))
}
const openFile = async (path: string, o: { preview?: boolean; side?: boolean; line?: number; range?: { from: number; to: number } } = {}): Promise<void> => {
  const p = untrack(project)
  if (!p) return
  const st = await p.fs.stat(path)
  if (!st || st.type === "dir") return
  await p.open(path)
  bufVersion.set(bufVersion.peek() + 1)
  const list = open.peek(), known = list.find((t) => t.path === path)
  if (!known) {
    // a preview tab is replaced by the next one opened in preview (unless it was kept)
    const keep = o.preview ? list.filter((t) => !t.preview) : list
    open.set([...keep, { path, ...(o.preview ? { preview: true } : {}) }])
  } else if (!o.preview && known.preview) promote(path)
  if (untrack(active) !== path) active.set(path)
  if (o.range) goTo.set({ ...goTo.peek(), [path]: o.range })
  else if (o.line) {
    goTo.set({ ...goTo.peek(), [path]: { from: offsetOf(untrack(p.buffers.get(path)!.text), o.line) } })
  }
  queueMicrotask(() => {
    const id = panelId(path)
    if (o.side && dock) {
      const L = dock.layout(), g = L && groupOf(L, id)
      if (L && g) dock.load(movePanel(L, id, g.id, "right"))
    }
    dock?.open(id)
  })
}
/** Tabs being closed (their "save?" question is open): a second close of the same tab waits for the first. */
const closing = new Map<string, Promise<boolean>>()
const closeTab = (path: string): Promise<boolean> => {
  const known = closing.get(path)
  if (known) return known
  const run = closeNow(path).finally(() => closing.delete(path))
  closing.set(path, run)
  return run
}
const closeNow = async (path: string): Promise<boolean> => {
  const p = untrack(project), b = p?.buffers.get(path)
  if (b && untrack(b.text) !== untrack(b.saved)) {
    // three answers: save, don't save, or keep the tab (Vazgeç, Esc, ×): dismissing never throws the edits away
    // (the call apart from its await: March's compiler before 0.3.1 awaited only the callee of `await f<T>(…)`)
    const asked = openDialog<"save" | "discard" | "cancel">(() => <p class="m-dialog-msg">Kaydetmezsen değişiklikler gider.</p>, {
      size: "sm", role: "alertdialog", title: t`${basename(path)} kaydedilsin mi?`, dismissValue: "cancel",
      footer: (close) => [
        <Button variant="ghost" onClick={() => close("cancel")}>Vazgeç</Button>,
        <Button variant="secondary" onClick={() => close("discard")}>Kaydetme</Button>,
        <Button variant="primary" data-autofocus="" onClick={() => close("save")}>Kaydet</Button>,
      ],
    })
    const answer = await asked
    print(`[${stamp()}] ${relative("/", path)}: ` + (answer === "save" ? t`kaydedilip kapatılıyor` : answer === "discard" ? t`kaydedilmeden kapatılıyor` : t`açık kaldı (Vazgeç)`), "muted")
    if (answer === "cancel") return false
    if (answer === "save") { await saveFile(path); if (untrack(b.conflict)) return false } else p!.revert(path)
  }
  if (!open.peek().some((t) => t.path === path)) return true
  open.set(open.peek().filter((t) => t.path !== path))
  // the next file in front: the dock's own choice for that group (followDock), else the last tab
  if (untrack(active) === path) active.set(open.peek().at(-1)?.path ?? null)
  // a file TypeScript follows in the background keeps its problems in the list (only the editor's own go)
  if (!tracked.has(path)) setProblems(path, [], "")
  return true
}
const togglePin = (path: string): void => { open.set(open.peek().map((t) => (t.path === path ? (t.pinned ? { path } : { path, pinned: true }) : t)).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))) }
const saveFile = async (path: string): Promise<void> => {
  const p = untrack(project); if (!p) return
  const r = await p.save(path)
  if (r === "conflict") { toastError(t`${basename(path)} bu arada başka yerde değişti: önce çakışmayı çöz`); dock?.open(panelId(path)); return }
  if (r === "saved") { print(`[${stamp()}] ` + t`💾 ${relative("/", path)} kaydedildi`, "success"); if (untrack(autoRun)) scheduleBuild(80) }
  else if (untrack(autoRun)) scheduleBuild(0)
}
const saveAll = async (): Promise<void> => { const p = untrack(project); if (!p) return; for (const path of p.dirty()) await saveFile(path); if (!p.dirty().length) scheduleBuild(0) }
const anyDirty = computed(() => { bufVersion(); return (project()?.dirty().length ?? 0) > 0 })

/** The conflict bar over an editor: the file changed elsewhere while it had edits here. */
/** An editor tab's content: the conflict bar and the file type that opens it (the code editor, a viewer). */
function EditorHost(props: { path: string }) {
  const p = untrack(project)!, b = p.buffers.get(props.path)!, f = fileOf(b)
  return <div class="pj-editor">
    {() => (b.conflict() ? lateView((m) => h(m.ConflictBar, { b, project, openDiff, icon: alertTriangle }))() : null)}
    <div class="pj-editor-body">{() => {
      kitReady(); kit?.typesOf(props.path)
      // the best type that takes the file (a type whose mount returns null passes it on: march/editors), else plain text
      return untrack(() => kit?.mount(f) ?? <pre class="m-app-plain">{() => f.text()}</pre>)
    }}</div>
  </div>
}

// ------------------------------------------------------------------------------------------------- the whole project for TypeScript
// Every code file of the project is followed by the TypeScript service, not only the open ones: an import of a file
// that changed (on disk, by search and replace, by git) is checked against its current text, and the Problems list
// covers the whole project. An open file's text is the editor's; a closed one's is read again when the project
// changes. Big projects: the first 400 code files.
const tracked = new Map<string, { disk: Signal<string>; stop(): void }>()
type Signal<T> = ReturnType<typeof signal<T>>
const CODE = /\.[cm]?[jt]sx?$/
/** What the code editor opens: code, and every text file (.env, captions, YAML…) so the `</>` text view of a visual
 *  editor is always editable. */
const CODE_TEXT = (p: string): boolean => /\.(m?[jt]sx?|css|html?|json|sh)$/i.test(p) || TEXT.test(p) || /\.(srt|vtt|lrc|txt|csv)$|(^|\/)\.env(\.[\w.-]+)?$/i.test(p)
async function syncTracked(p: Project): Promise<void> {
  const svc = tsSvc
  if (!svc) return
  const want = untrack(p.paths).filter((e) => !e.dir && CODE.test(e.path) && !/\.d\.ts$/.test(e.path)).slice(0, 400).map((e) => e.path)
  const keep = new Set(want)
  for (const [path, t] of tracked) if (!keep.has(path)) { t.stop(); tracked.delete(path); setProblems(path, [], "") }
  for (const path of want) {
    const b = p.buffers.get(path)
    const disk = b ? untrack(b.saved) : await readLf(p.fs, path).catch(() => "")
    if (untrack(project) !== p) return
    const known = tracked.get(path)
    if (known) { if (untrack(known.disk) !== disk) known.disk.set(disk); continue }
    const d = signal(disk)
    const text = (): string => { bufVersion(); const buf = p.buffers.get(path); return buf ? buf.text() : d() }
    createRoot((dispose) => {
      const h = svc.track({ path, text })
      // its problems while no editor shows it (an open editor reports its own)
      effect(() => { const list = h.problems(); if (!open().some((t) => t.path === path)) untrack(() => setProblems(path, list, text())) })
      tracked.set(path, { disk: d, stop: () => { h.stop(); dispose() } })
    })
  }
}
const untrackAll = (): void => { for (const [path, t] of tracked) { t.stop(); setProblems(path, [], "") } tracked.clear() }

// ------------------------------------------------------------------------------------------------- diffs (for git)
const diffs = signal<{ id: string; title: string; left: string; right: string; onSave?: (t: string) => void }[]>([])
const openDiff: ProjectContext["openDiff"] = (o) => {
  const id = `d:${Date.now().toString(36)}`
  diffs.set([...diffs.peek(), { id, title: o.title, left: o.left.text, right: o.right.text, ...(o.onSave ? { onSave: o.onSave } : {}) }])
  queueMicrotask(() => dock?.open(id))
}

// ------------------------------------------------------------------------------------------------- search, quick open, outline
const searchScope = signal("/")
const searchFocus = signal(0)
const pickFiles = signal(false)
const fileItems = (): PickItem<string>[] => (project()?.paths() ?? []).filter((e) => !e.dir).map((e) => ({ label: basename(e.path), hint: relative("/", dirname(e.path)) || t`kök`, value: e.path }))
const symbolItems = signal<PickItem<{ from: number; to: number }>[] | null>(null)
const outline = signal<{ name: string; kind: string; depth: number; from: number; line: number; range: { from: number; to: number } }[]>([])
const readOutline = async (): Promise<void> => {
  const p = untrack(project), path = untrack(active)
  const b = path ? p?.buffers.get(path) : null
  if (!b || !tsSvc || !/\.[jt]sx?$/.test(path!)) { outline.set([]); return }
  const text = untrack(b.text)
  const list = await tsSvc.symbols(path!, text).catch(() => [])
  // the name itself is selected (text.ts › nameRange): an unnamed `export default` starts at its keyword
  outline.set(list.map((x) => ({ name: x.name, kind: x.kind, depth: x.depth, from: x.from, line: lineColOf(text, x.from).line, range: nameRange(text, x.from, x.name, x.to) })))
}
const kindTr = (): Record<string, string> => ({ function: t`işlev`, "local function": t`işlev`, const: t`sabit`, let: t`değişken`, var: t`değişken`, class: t`sınıf`, method: t`metot`, property: t`özellik`, interface: t`arayüz`, type: t`tür`, alias: t`tür`, enum: "enum", module: t`modül` })
const openSymbols = async (): Promise<void> => {
  await readOutline()
  symbolItems.set(untrack(outline).map((x) => ({ label: `${"  ".repeat(x.depth)}${x.name}`, hint: `${kindTr()[x.kind] ?? x.kind} · ${x.line}`, value: x.range })))
}

// ------------------------------------------------------------------------------------------------- status
const statusItems = signal<Record<string, StatusItem>>({})
const setStatus: ProjectContext["status"] = (item) => {
  if (!item) return
  statusItems.set({ ...statusItems.peek(), [item.id]: { id: item.id, text: item.text, ...(item.icon ? { icon: item.icon } : {}), ...(item.title ? { title: item.title } : {}), ...(item.onClick ? { onSelect: item.onClick } : {}) } })
}

// ------------------------------------------------------------------------------------------------- opening projects
let shownId = ""
/** An example's own files (path → text): "compare with the example" shows what the user changed. */
const originals = new Map<string, string>()
const useProject = async (origin: ProjectOrigin, label: string): Promise<void> => {
  opening.set(label); openError.set("")
  try {
    const next = await openProject(origin)
    const old = untrack(project)
    // the old project's tabs go (their edits were asked about before switching)
    batch(() => { old?.dispose(); files.clear(); open.set([]); active.set(null); problemsBy.set({}); diffs.set([]); drawn.set(false); project.set(next) })
    lastCode = ""
    print(`[${stamp()}] ` + t`📂 ${untrack(next.title)} açıldı (${originLabel(next.origin)})`, "info")
    // the tabs this project had open last time, else its entry and readme
    let restore: { open: string[]; active?: string } | null = null
    try { restore = JSON.parse(localStorage.getItem(`sc.project.tabs:${next.key}`) ?? "null") } catch { /* none */ }
    const entry = "/" + (untrack(next.manifest)?.entry ?? "src/main.tsx").replace(/^\.?\//, "")
    const first = restore?.open.length ? restore.open : [entry, "/README.md"]
    for (const f of first) await openFile(f)
    if (restore?.active) await openFile(restore.active)
    else await openFile(entry)
    scheduleBuild(0)
  } catch (e) {
    openError.set(String((e as Error)?.message ?? e))
  } finally { opening.set(null) }
}
/** What the build loads besides code (build.ts: a stylesheet is adopted, JSON is data, Markdown / text / SVG is a
 * string): declared for TypeScript, so `import "./styles.css"` is no problem. */
const ASSET_TYPES = `declare module "*.css" { const sheet: CSSStyleSheet; export default sheet }
declare module "*.json" { const value: any; export default value }
declare module "*.md" { const text: string; export default text }
declare module "*.txt" { const text: string; export default text }
declare module "*.svg" { const text: string; export default text }
`
/** The editor commands (Ctrl+Shift+P finds them; the dock's tab menu has close / maximize). */
const tabCommands = definePlugin({
  id: "project.tabs", title: "Sekmeler",
  activate(c) {
    const cur = (): string | null => untrack(active)
    c.command({ id: "project.pin", title: () => t`Sekmeyi sabitle / bırak`, run: () => { const a = cur(); if (a) togglePin(a) } })
    c.command({ id: "project.split", title: () => t`Dosyayı yanda aç`, shortcut: "mod+\\", run: () => { const a = cur(); if (a) void openFile(a, { side: true }) } })
    c.command({ id: "project.closeOthers", title: () => t`Diğer sekmeleri kapat`, run: () => void (async () => { const a = cur(); for (const t of [...open.peek()]) if (t.path !== a && !t.pinned && !(await closeTab(t.path))) break })() })
    c.command({ id: "project.closeSaved", title: () => t`Kaydedilmiş sekmeleri kapat`, run: () => { const p = untrack(project); if (!p) return; const dirty = new Set(p.dirty()); for (const t of open.peek()) if (!dirty.has(t.path) && !t.pinned) void closeTab(t.path) } })
    c.command({ id: "project.closeAll", title: () => t`Bütün sekmeleri kapat`, run: () => void (async () => { for (const t of [...open.peek()]) if (!t.pinned && !(await closeTab(t.path))) break })() })
    c.command({ id: "project.reveal", title: () => t`Açık dosyayı gezginde göster`, run: () => { follow.set(true); dock?.open("explorer") } })
    c.command({ id: "project.revert", title: () => t`Dosyayı kaydedilmiş haline döndür`, run: () => { const a = cur(); if (a) untrack(project)?.revert(a) } })
    c.command({ id: "project.compareSaved", title: () => t`Kaydedilmiş hali ile karşılaştır`, run: () => { const a = cur(), b = a ? untrack(project)?.buffers.get(a) : null; if (a && b) openDiff({ title: t`${basename(a)}: kaydedilmiş ↔ şimdiki`, left: { path: a, text: untrack(b.saved) }, right: { path: a, text: untrack(b.text) } }) } })
    c.command({ id: "project.compareExample", title: () => t`Örneğin aslı ile karşılaştır`, run: () => { const a = cur(), b = a ? untrack(project)?.buffers.get(a) : null; const o = a ? originals.get(a) : undefined; if (!a || !b) return; if (o === undefined) { toast(t`Bu dosya örnekte yok (sonradan eklendi)`); return } openDiff({ title: t`${basename(a)}: örnek ↔ seninki`, left: { path: a, text: o }, right: { path: a, text: untrack(b.text) } }) } })
    c.command({ id: "project.changes", title: () => t`Örneğe göre değişen dosyalar`, run: () => void late().then(async (m) => { const p = untrack(project); if (!p || p.origin !== "example") { toast(t`Bu bir örnek proje değil`); return } print(`[${stamp()}] ${await m.changesFrom(p, originals)}`, "info"); dock?.open("output") }) })
    c.command({ id: "project.new", title: () => t`Yeni proje…`, run: () => void newProject() })
    c.command({ id: "project.openFolder", title: () => t`Bilgisayardan klasör aç…`, run: () => void openLocal() })
    c.command({ id: "project.importZip", title: () => t`Zip içe aktar…`, run: importZip })
    c.command({ id: "project.exportZip", title: () => t`Projeyi zip olarak indir`, run: () => void exportZip() })
  },
})
const originLabel = (k: Project["origin"]): string => ({ example: t`örnek · bu tarayıcıda`, browser: t`bu tarayıcıda`, local: t`bilgisayarındaki klasör`, zip: "zip", new: t`yeni` } as Record<string, string>)[k] ?? k
/** Asks about unsaved edits before leaving the project. */
const leaveOk = async (): Promise<boolean> => {
  const p = untrack(project)
  const dirty = p?.dirty() ?? []
  if (!dirty.length) return true
  const save2 = await confirm({ title: t`${dirty.length} dosyada kaydedilmemiş değişiklik var`, message: dirty.map((d) => relative("/", d)).join(", "), ok: t`Kaydet ve devam et`, cancel: t`Kaydetmeden devam et` })
  if (save2) await saveAll()
  return true
}
/** Open a folder on the user's computer: our own explanation first, then the browser's permission. */
// opening a folder of the computer comes with the late panels (late-tools.tsx)
const openLocal = async (): Promise<void> => (await late()).openLocal({ leaveOk, use: useProject, error: toastError })
const importZip = (): void => {
  const input = document.createElement("input")
  input.type = "file"; input.accept = ".zip,application/zip"
  input.addEventListener("change", () => void (async () => {
    const file = input.files?.[0]; if (!file || !(await leaveOk())) return
    await useProject({ kind: "zip", name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) }, file.name)
  })())
  input.click()
}
const newProject = async (): Promise<void> => {
  const name = await prompt({ title: t`Yeni proje`, label: t`Proje adı`, value: "Yeni proje", validate: (v) => (v.trim() ? null : t`Bir ad yaz`) })
  if (!name || !(await leaveOk())) return
  await useProject({ kind: "new", name: name.trim(), files: starter(name.trim()) }, name)
}
// the zip download and the share action come with the late panels (late-tools.tsx)
const exportZip = async (): Promise<void> => { const p = untrack(project); if (p) await (await late()).exportZip(p) }
const share = async (): Promise<void> => { const p = untrack(project); if (p) await (await late()).share(p) }
const projectMenu = (): MenuItem[] => {
  const recents = readRecents().filter((r) => r.kind !== "example" && r.key !== untrack(project)?.key)
  return [
    { label: t`Yeni proje…`, icon: plus, onSelect: () => void newProject() },
    { label: t`Bilgisayardan klasör aç…`, icon: folder, onSelect: () => void openLocal() },
    { label: t`Zip içe aktar…`, icon: upload, onSelect: importZip },
    "-",
    { label: t`Zip olarak indir`, icon: download, onSelect: () => void exportZip() },
    { label: t`Paylaş…`, icon: link, onSelect: () => void share() },
    ...(untrack(project)?.reset ? [{ label: t`Örneğin aslına dön…`, icon: rotateCcw, onSelect: () => void resetExample() } as MenuItem] : []),
    ...(recents.length ? ["-" as const, ...recents.slice(0, 8).map((r): MenuItem => ({ label: r.title, icon: r.kind === "local" ? hardDrive : database, onSelect: () => void openRecent(r) }))] : []),
  ]
}
const openRecent = async (r: ReturnType<typeof readRecents>[number]): Promise<void> => {
  if (!(await leaveOk())) return
  const o = await reopen(r, true)
  if (o === "denied") { toastError(t`${r.title}: klasör izni verilmedi`); return }
  if (!o) { toastError(t`${r.title} bulunamadı`); forgetRecent(r.key); return }
  await useProject(o, r.title)
}
const resetExample = async (): Promise<void> => {
  const p = untrack(project); if (!p?.reset) return
  if (!(await confirm({ title: t`Örneğin aslına dönülsün mü?`, message: t`Bu örnekte yaptığın bütün değişiklikler gider; dosyalar ilk hallerine döner.`, danger: true, ok: t`Aslına dön` }))) return
  await p.reset()
  toast(t`Örnek ilk haline döndü`)
  scheduleBuild(0)
}

// ------------------------------------------------------------------------------------------------- the context activities get
const ctx: ProjectContext = {
  get fs(): FileSystem { return untrack(project)!.fs },
  root: "/",
  openFile: (path, o) => void openFile(path, { ...(o?.line ? { line: o.line } : {}), ...(o?.preview ? { preview: true } : {}) }),
  openDiff,
  notify: (msg, kind) => { if (kind === "error") toastError(msg); else toast(msg) },
  status: setStatus,
  refresh: () => { const p = untrack(project); if (p) { p.version.set(p.version.peek() + 1); for (const b of p.buffers.values()) void p.takeTheirs(b.path).catch(() => {}) } },
  confirm: (msg, o) => confirm({ title: msg, ...(o?.danger ? { danger: true } : {}), ...(o?.ok ? { ok: o.ok } : {}) }),
}

// ------------------------------------------------------------------------------------------------- panels
/** The activity chosen last (the bar marks it while its panel shows). */
const side = signal<string | null>("explorer")
/** The dock's layout as a signal (set once the dock is there): what is visible is read from it, never kept apart. */
const dockLayout = signal<unknown>(null)
/** The panels on screen: the front tab of every group that is not collapsed (and not behind another group's maximize). */
const visiblePanels = computed((): ReadonlySet<string> => {
  const L = dockLayout() as { max?: string | null } | null
  if (!L) return new Set()
  const groups = groupsOf(L) as { id: string; panels: string[]; active?: string; collapsed?: boolean }[]
  return new Set(groups.filter((g) => !g.collapsed && (!L.max || L.max === g.id) && g.active).map((g) => g.active!))
})
const SIDE_PANELS = ["explorer", "search", "outline"]
const explorer = () => <Explorer follow={follow} setFollow={(v) => follow.set(v)} host={{
  project: () => project(), active: () => active(), open: (path, o) => void openFile(path, o ?? {}), problems: () => problemCounts(),
  moved: (from, to) => {
    // open tabs follow a renamed file or folder
    const p = untrack(project); if (!p) return
    const map = (x: string): string => (isInside(x, from) ? to + x.slice(from.length) : x)
    for (const [k, b] of [...p.buffers]) if (isInside(k, from)) { p.buffers.delete(k); b.path = map(k); p.buffers.set(b.path, b); files.delete(k) }
    open.set(open.peek().map((t) => ({ ...t, path: map(t.path) })))
    if (untrack(active)) active.set(map(untrack(active)!))
  },
  removed: (paths) => { for (const t of open.peek()) if (paths.some((d) => isInside(t.path, d))) { const p = untrack(project); p?.buffers.delete(t.path); files.delete(t.path) } open.set(open.peek().filter((t) => !paths.some((d) => isInside(t.path, d)))) },
  searchIn: (dir) => { searchScope.set(dir); dock?.open("search"); searchFocus.set(searchFocus.peek() + 1) },
  newFiles: () => editors.newFiles(),
  starter: (path) => editors.starter(path),
}} />
// the outline panel's list comes with the late panels (late-tools.tsx)
const outlinePanel = lateView((m) => h(m.OutlinePanel as never, { items: outline, kinds: kindTr(), Empty, pick: (range: { from: number; to: number }) => { const p = active(); if (p) { goTo.set({ ...goTo.peek(), [p]: range }); dock?.open(panelId(p)) } } } as never))
const previewTheme = signal(""), previewMode = signal<"system" | "light" | "dark">("system")
const preview = () => <AppPreview toolbar={PREVIEW_TOOLBAR} scope={previewScope} theme={previewTheme} mode={previewMode} language={previewLang} languages={() => langsSig()?.languageList() ?? [{ value: "", label: t`Varsayılan Dil` }]}
  tools={<>
    <IconButton icon={play} size="sm" variant="ghost" label="Derle ve çalıştır (Ctrl+Enter)" onClick={() => void buildNow(true)} />
    <IconButton icon={zap} size="sm" variant={() => (autoRun() ? "secondary" : "ghost")} pressed={autoRun} label="Kaydedince çalıştır" onClick={() => autoRun.set(!autoRun.peek())} />
    {() => (building() ? <Spinner size="sm" label="Derleniyor" /> : null)}
    <CaptureTools host={host} name={() => untrack(project)?.manifest()?.name ?? "proje"} say={(text, tone) => print(`[${stamp()}] ${text}`, tone)} />
  </>}>
  <div class="sc-pv-host pj-pv-host" m:no-select ref={(box: HTMLElement) => host.attach(box)}>
    {() => (drawn() ? null : <div class="sc-playground-empty sc-pv-wait"><b>Önizleme</b><span>{() => (opening() ? t`Proje açılıyor…` : building() ? t`Derleniyor…` : t`Kaydedince burada çalışır`)}</span></div>)}
  </div>
  {runErrors.Box}
</AppPreview>
// the shell's commands (terminal.ts) come with the late panels: made the first time the Terminal is shown
let shell: ReturnType<Awaited<ReturnType<typeof late>>["projectShell"]> | null = null
const terminalPanel = lateView((m) => {
  shell ??= m.projectShell({ project: () => project(), open: (path) => void openFile(path), build: () => buildNow(), problems: () => allProblems() })
  return <Terminal scheme="dark" height="100%" class="sc-console" label="Proje terminali" commands={shell.commands} prompt={shell.prompt} persist="march-project" welcome={[t`MarchIDE proje terminali: ls, cd, cat, tree, find, grep, mkdir, touch, mv, cp, rm, open, build, zip, problems… (help)`]} />
})
// the Console's tools (preview-host.tsx › ConsoleTools, as in layout: component): Debug / Release, the last build's
// languages over the output, its files
const buildMode = buildModeSignal("sc.project.buildMode")
const consoleLangs = signal(false)
/** What the last build was made of (the output builds it again in the chosen kind). */
let lastInputs: { files: Record<string, string>; entry: string } | null = null
const showOutput = async (): Promise<void> => {
  if (!lastInputs) return
  const release = untrack(buildMode.mode) === "release"
  const b = await builder.build(lastInputs.files, lastInputs.entry, { release, packages: untrack(deps) })
  if (!b?.ok) return
  const m = await late()
  await m.openBuildOutput({ build: b, name: untrack(project)?.manifest()?.name ?? "project", entry: lastInputs.entry, js: builder.js, release, minify: builder.minify,
    languages: untrack(() => { const L = langsOf(m); return Object.fromEntries(Object.keys(L.langs()).map((c) => [c, L.langFile(c)])) }) })
}
const outputPanel = () => ideConsole.Panel({ side: () => (consoleLangs() ? lateView((m) => langsOf(m).Panel())() : null),
  tools: <ConsoleTools mode={buildMode.mode} hasBuild={() => !!lastBuild()} showOutput={() => void showOutput()} langs={consoleLangs} toggleLangs={() => consoleLangs.set(!consoleLangs.peek())}
    setMode={(m) => { if (!buildMode.set(m)) return; print(`[${stamp()}] ` + (m === "release" ? t`📦 Release: dosya adı, kaynak yeri ve hata ayıklama bilgisi yok; küçültülmüş` : t`🐞 Debug: kaynak yerleri ve adlar derlemede (araçlar için)`), "info"); scheduleBuild(0) }} /> })

// ------------------------------------------------------------------------------------------------- the AI
// the user's own AI (march-app-ui's vault and AI plugins, as in layout: component): keys encrypted in this browser,
// requests from here to the provider. It knows the project: the file in front, the list of every file, and the full
// text of the files a message names or the file in front imports; a code block goes into the file in front, or into
// the file its first line names (`// file: src/x.tsx`, made when it is new), as an edit you can undo and save.
const AI_RULES = "The workspace is a multi-file March Project: march.project.json names its entry (its default export is the app the preview draws); files import each other with relative paths (./data/x.ts). A message brings the project's file list and the files it is about.\nWhen you change a file, reply with the WHOLE file in one fenced code block whose first line is a comment naming it (// file: src/path.tsx); several files: one block each. A new file is made from such a block. Then a short list of what changed. Keep answers short and concrete."
let aiSys: (() => Promise<string>) | null = null
const AI_SYSTEM = async (): Promise<string> => (aiSys ??= (await late()).aiSystem(AI_RULES))()
const aiContext = () => {
  const file = untrack(active), b = file ? untrack(project)?.buffers.get(file) : undefined
  const ta = document.activeElement
  const selection = ta instanceof HTMLTextAreaElement && ta.classList.contains("m-ced-input") && ta.selectionEnd > ta.selectionStart ? ta.value.slice(ta.selectionStart, ta.selectionEnd) : undefined
  const problems = untrack(allProblems).filter((p) => p.file === file).map((p) => `${relative("/", p.file)}:${p.line}:${p.col} ${p.error ? "error" : "warning"} ${p.message}`)
  const e = runErrors.current()
  return { file: file ? relative("/", file) : undefined, code: b ? untrack(b.text) : undefined, selection, problems, error: e ? [e.title, ...e.frames.map((f) => `  at ${f.fn} (${f.file}:${f.line})`)].join("\n") : undefined }
}
/** What the model reads besides March's docs: the project's files, and the text of those the message or the file in front is about. */
const aiProject = async (text: string): Promise<string> => {
  const p = untrack(project)
  if (!p) return ""
  const all = untrack(p.paths).filter((e) => !e.dir).map((e) => relative("/", e.path))
  const front = untrack(active), frontText = front ? untrack(p.buffers.get(front)?.text ?? (() => "")) : ""
  const imported = [...frontText.matchAll(/from\s+["'](\.{1,2}\/[^"']+)["']/g)].map((m) => relative("/", join(dirname(front ?? "/"), m[1]!)))
  const named = all.filter((f) => text.includes(f) || text.includes(basename(f)))
  const pick = [...new Set([...named, ...imported])].filter((f) => all.includes(f) && "/" + f !== front)
  let budget = 60_000
  const parts: string[] = []
  for (const f of pick) {
    const t = await readLf(p.fs, "/" + f).catch(() => "")
    if (t.length > budget) continue
    budget -= t.length
    parts.push(`--- ${f}\n${t}`)
  }
  return [`Project files (${all.length}):\n${all.join("\n")}`, ...parts].join("\n\n")
}
/** A code block into a file: the one its first line names (made when new), else the file in front. */
const aiApply = (file: string, code: string): void => {
  const named = /^\s*\/\/\s*file:\s*(\S+)\s*\n/.exec(code)
  const target = "/" + (named ? named[1]! : file).replace(/^\/+/, "")
  const body = named ? code.slice(named[0].length) : code
  void (async () => {
    const p = untrack(project)
    if (!p) return
    if (!(await p.fs.stat(target))) await p.fs.writeFile(target, "")
    await openFile(target)
    const b = p.buffers.get(target)
    if (!b) return
    // the file's text: its editor follows it and keeps the change as one step (Ctrl+Z takes it back); saving builds
    b.text.set(body)
    bufVersion.set(bufVersion.peek() + 1)
    print(`[${stamp()}] ` + t`✨ AI önerisi ${relative("/", target)} dosyasına yazıldı (kaydedince derlenir; Ctrl+Z geri alır)`, "success")
  })()
}
const ai = aiPlugin({ context: aiContext, apply: aiApply, open: (id) => dock?.open(id), system: AI_SYSTEM, panel: { place: { near: "output" } },
  reference: async (text) => [await (await late()).aiReference(text), await aiProject(text)].filter(Boolean).join("\n\n") })

const BASE: AppPanel[] = [
  { id: "explorer", title: () => t`Gezgin`, icon: filesIcon, content: explorer, min: [180, 120] },
  { id: "search", title: () => t`Ara`, icon: searchIcon, content: lateView((m) => h(m.SearchPanel, { project: () => project(), scope: () => searchScope(), setScope: (d: string) => searchScope.set(d), focusToken: () => searchFocus(), open: (path: string, range?: { from: number; to: number }) => void openFile(path, { range }) } as never)) },
  { id: "outline", title: () => t`Ana hat`, icon: listIcon, content: outlinePanel },
  { id: "preview", title: () => t`Önizleme`, icon: monitor, content: preview },
  { id: "problems", title: () => t`Problemler`, icon: alertTriangle, badge: () => allProblems().length || null, content: lateView((m) => h(m.ProblemsPanel, { problems: () => allProblems(), onPick: (p: IdeProblem) => void openFile(p.file, { range: { from: p.from, to: p.to } }) })) },
  { id: "output", title: () => t`Çıktı`, icon: fileText, content: outputPanel },
  { id: "terminal", title: () => t`Terminal`, icon: terminalIcon, content: terminalPanel },
  // lang.json: the project's languages (the default texts of the last build, the languages in lang/, the AI's)
  { id: "langs", title: () => t`Diller`, icon: globe, place: { near: "output" } as never, content: lateView((m) => langsOf(m).Panel()) },
  // march.project.json › dependencies: npm packages (ESM from jsDelivr, bundled into the app)
  { id: "packages", title: () => t`Paketler`, icon: packageBox, place: { near: "output" } as never, content: lateView((m) => packagesOf(m).Panel()) },
]
const tabPanels = computed((): AppPanel[] => {
  const p = project()
  if (!p) return []
  bufVersion()
  const list = open().filter((t) => p.buffers.has(t.path))
  const first = list[0] ? panelId(list[0].path) : null
  return list.map((t): AppPanel => {
    const b = p.buffers.get(t.path)!, k = kindOf(t.path)
    return {
      id: panelId(t.path), title: `${t.preview ? "◌ " : ""}${basename(t.path)}`, icon: t.pinned ? pin : k.icon as never, closable: !t.pinned,
      dirty: () => b.text() !== b.saved(), place: editorPlace(panelId(t.path) === first ? null : first),
      content: () => <EditorHost path={t.path} />,
    }
  })
})
const activityPanels = computed((): AppPanel[] => activities().map((a) => ({ id: `act:${a.id}`, title: a.label, icon: a.icon as never, badge: () => { const n = a.badge?.(); return typeof n === "number" ? n || null : null }, content: () => untrack(() => a.render(ctx)) })))
const diffPanels = computed((): AppPanel[] => diffs().map((d) => ({ id: d.id, title: d.title, icon: history, closable: true, content: lateView((m) => h(m.DiffView, { left: d.left, right: d.right })) })))
const allPanels = computed((): AppPanel[] => [...BASE.slice(0, 3), ...activityPanels(), ...tabPanels(), ...diffPanels(), ...BASE.slice(3)])

// The default arrangement (also what "Reset layout" returns to): the Explorer / Search / Outline group at the left
// (19 %; Source Control under it, 45 %), in the middle the editor tabs (75 %) over Output / Problems / Terminal (25 %, Output in
// front), the app's preview alone at the right (40 %). The editors have no group of their own in the tree: the first
// file opened goes above "output" (editorPlace), the next ones join it, so the middle column is right whatever opens.
const BOTTOM = ["output", "problems", "terminal"]
const SIDE = ["explorer", "search", "outline"]
// the left column: the files, search and outline over Source Control (its own group; gone where no git activity runs)
const LEFT = (w: number, o: { collapsed?: boolean } = {}) => [w, col([0.55, tabs(SIDE, o)], [0.45, tabs(["act:scm"], o)])] as [number, ReturnType<typeof col>]
const PRESETS: Record<string, Preset> = {
  main: {
    get title() { return t`Proje` },
    tree: () => row(LEFT(0.19), [0.41, tabs(BOTTOM, { active: "output" })], [0.4, tabs(["preview"])]),
  },
  code: { get title() { return t`Yalnız kod` }, tree: () => row(LEFT(0.2), [0.8, tabs(BOTTOM, { active: "output" })]) },
  preview: { get title() { return t`Önizleme büyük` }, tree: () => row(LEFT(0.16, { collapsed: true }), [0.34, tabs(BOTTOM, { active: "output" })], [0.5, tabs(["preview"])]) },
}
/** Where an editor tab goes the first time: beside the first editor already open, else above the Output group. */
const editorPlace = (first: string | null): never => (first ? { near: first } : { near: "output", zone: "top", size: 0.75 }) as never

// ------------------------------------------------------------------------------------------------- the layout
export default function ProjectLayout(props: { ide: () => IdeJson; id: () => string; ready?: (id: string) => void }) {
  // the ide.json's files are the example; the user's copy of it lives in this browser (model.ts)
  effect(() => {
    const ide = props.ide(), id = props.id()
    if (!ide.sources.length || id === shownId) return
    shownId = id
    untrack(() => void (async () => {
      await leaveOk()
      originals.clear(); for (const s of ide.sources) originals.set("/" + s.name.replace(/^\/+/, ""), s.code)
      await useProject({ kind: "example", id, files: ide.sources.map((s) => ({ name: s.name, code: s.code })) }, id)
      props.ready?.(id)
    })())
  })
  // the open tabs are remembered per project
  effect(() => {
    const p = project(), list = open(), a = active()
    if (!p) return
    try { localStorage.setItem(`sc.project.tabs:${p.key}`, JSON.stringify({ open: list.filter((t) => !t.preview).map((t) => t.path), active: a })) } catch { /* private mode */ }
  })
  // the tab in front follows the dock
  const followDock = (api: DockApi): void => {
    dock = api
    effect(() => {
      const L = api.layout()
      dockLayout.set(L)
      if (!L) return
      // the group that holds the files: its active tab is the file in front
      for (const g of (L as unknown as { root: unknown }).root ? groupsOf(L) : []) { const path = g.active ? pathOf(g.active) : null; if (path && g.panels.some((x) => pathOf(x))) { if (path !== untrack(active)) active.set(path); break } }
    })
  }
  // a saved file builds; a manifest change too
  effect(() => { const p = project(); if (!p) return; p.manifest(); untrack(() => scheduleBuild(200)) })
  // an external change to a source file rebuilds (the disk, git, another tab)
  effect(() => { const c = project()?.lastExternal(); if (c && /\.(tsx?|jsx?|css|json)$/.test(c.path)) untrack(() => { print(`[${stamp()}] ` + t`↻ ${relative("/", c.path)} dışarıda değişti`, "info"); if (autoRun.peek()) scheduleBuild(250) }) })
  onCleanup(() => { clearTimeout(buildTimer); void host.pending()?.then((r) => r.stop()) })
  // Source Control (march/git): the "scm" activity, the explorer's git letters, the branch in the status bar
  onCleanup(installScm({
    project: () => project(), ctx, log: (text, tone) => print(`[${stamp()}] ${text}`, tone),
    use: async (origin, label) => { if (await leaveOk()) await useProject(origin, label) },
    vault: () => (kitReady(), kit?.service<{ vault: never }>("vault")?.vault ?? null),
  }))
  // "Tasarım modu" (march/designer's designModePlugin): the toolbar's design button / Ctrl+Shift+D opens it full width
  // over the editor and the preview; its edits are typing in the .tsx buffer, so save, dirty and git work as before
  // design mode (project/designer.tsx) comes with the late panels: installed when the page is idle after opening, or
  // on the toolbar button's first click (Ctrl+Shift+D works once it is installed)
  const designHost: Parameters<Awaited<ReturnType<typeof late>>["installDesigner"]>[0] = {
    project: () => project(), kit: () => (kitReady(), kit ?? null), dock: () => dock ?? null,
    file: () => { bufVersion(); const a = active(), b = a ? project()?.buffers.get(a) : undefined; return b && /\.[jt]sx$/.test(b.path) ? fileOf(b) : null },
    openFile: (path, o) => void openFile(path, o ?? {}), code: () => builtCode(), build: () => void buildNow(true),
    fileFor: async (path) => { const p = untrack(project); if (!p) return null; const b = await p.open(path); return b.binary ? null : fileOf(b) },
  }
  type Design = ReturnType<Awaited<ReturnType<typeof late>>["installDesigner"]>
  const designSig = signal<Design | null>(null)
  const designOf = (m: Awaited<ReturnType<typeof late>>): Design => untrack(designSig) ?? (designSig.set(createRoot(() => m.installDesigner(designHost))), untrack(designSig)!)
  const design = {
    active: (): boolean => designSig()?.active() ?? false,
    toggle: (): void => void late().then((m) => designOf(m).toggle()),
    close: (): void => untrack(designSig)?.close(),
  }
  onCleanup(() => untrack(designSig)?.dispose())
  // the preview follows the language picked (no build: the runtime writes the texts again in place)
  effect(() => { const lang = previewLang(), file = lang ? langFile(lang) : null; void host.pending()?.then((r) => r.setLanguage(lang || null, file)) })
  // the late panels (and with them the languages and their files) when the page has a free moment after opening
  void idle(3000).then(() => late()).then((m) => { langsOf(m); designOf(m) }, () => undefined)
  // the outline (panel, Ctrl+Shift+O): read again when the file in front changes, a moment after typing stops (the offsets follow the text)
  let outlineTimer: ReturnType<typeof setTimeout> | undefined
  effect(() => { const a = active(); bufVersion(); kitReady(); if (a) project()?.buffers.get(a)?.text(); clearTimeout(outlineTimer); outlineTimer = setTimeout(() => void readOutline(), 250) })
  onCleanup(() => clearTimeout(outlineTimer))
  // the whole project for TypeScript: again after every change (a new project: the old one's files go first)
  let trackedFor: Project | null = null, trackTimer: ReturnType<typeof setTimeout> | undefined
  effect(() => {
    kitReady()
    const p = project()
    if (!p) return
    p.version()
    untrack(() => {
      if (trackedFor !== p) { untrackAll(); trackedFor = p }
      clearTimeout(trackTimer); trackTimer = setTimeout(() => void syncTracked(p), 300)
    })
  })
  onCleanup(() => { clearTimeout(trackTimer); untrackAll() })
  // what tools/check-projects.mjs reads in a headless browser: the project's code files, opening one (its type check
  // starts), the problems, whether the app was drawn and its run error. Read only; nothing here changes the project.
  // what tools/check-projects.mjs reads in a headless browser (late-tools.tsx › checkHooks): its first ready() loads
  // them with the late panels, so a visitor's page never downloads them
  const check: Record<string, unknown> & { ready: () => boolean } = { ready: () => false }
  let hooks = false
  check.ready = () => {
    if (!hooks) { hooks = true; void late().then((m) => Object.assign(check, m.checkHooks({
      project, opening, openFile: (path) => openFile(path), problems: allProblems, relative, drawn, building, buildOk: lastBuildOk, runError: () => runErrors.current()?.title ?? null,
      panels: () => ["explorer", "search", "outline", "langs", "packages", "ai", "ai-keys", ...activities().map((a) => `act:${a.id}`)],
      dock: () => dock as never, visible: visiblePanels, tabs: open, bump: () => bufVersion.set(bufVersion.peek() + 1), closeTab,
      themes: () => colorThemes().map((t) => t.id), setTheme: (id) => previewTheme.set(id), frame: () => host.frame() ?? null,
      outline, active, goTo: (path, range) => goTo.set({ ...goTo.peek(), [path]: range }), panelId, deps, packages,
      buildFile: async (path) => { const p = untrack(project); if (!p) return null; const r = await builder.build(await p.sources(), path.replace(/^\//, ""), { packages: untrack(deps) }); return r ? { ok: r.ok, packages: Object.fromEntries((await late()).sizesOf(r.inputs)) } : null },
      ts: () => tsSvc as never,
    }), { ready: () => !!project() && !opening() }), () => { hooks = false }) }
    return false
  }
  ;(globalThis as { __marchProjectCheck?: unknown }).__marchProjectCheck = check
  onCleanup(() => { delete (globalThis as { __marchProjectCheck?: unknown }).__marchProjectCheck })

  const PLUGINS = [
    tabCommands,
    // the user's encrypted vault (AI keys, git tokens) with its panel, and the AI chat that knows the project
    vaultPlugin({ panel: { place: { near: "output" } } }),
    ai,
    typeScriptPlugin({ worker: appUrl("playground/ts-worker.js"), typescript: appUrl("playground/ts/typescript.js"), lib: appUrl("playground/ts/"),
      // the project's other files, so an import of ./data/x.ts is known (read once when the service starts)
      env: async () => { const p = untrack(project); const out: Record<string, string> = { "/march-project-assets.d.ts": ASSET_TYPES }; if (p) for (const [k, v] of Object.entries(await p.sources())) if (/\.[jt]sx?$/.test(k)) out["/" + k] = v; return out } }),
    codeEditorPlugin({ match: CODE_TEXT, save: (f) => void saveFile(f.path), formatOnSave: true, problems: setProblems, openProblems: () => dock?.open("problems"), goTo: (path) => goTo()[path] }),
    marchLanguagePlugin({ catalog: (): Promise<MarchCatalog> => fetch(appUrl("api/index.tr.json")).then((r) => r.json() as Promise<MarchCatalog>) }),
    viewersPlugin({ read: (path) => untrack(project)!.fs.readFile(path), binary: (path) => isBinaryPath(path) || !!untrack(project)?.buffers.get(path)?.binary, edit: (f) => { const t = kit?.fileTypes().find((x) => x.id !== "markdown" && (typeof x.match === "function" ? x.match("x.ts") : x.match.test("x.ts"))); return t ? t.mount(f) : null } }),
    editors.plugin,
    editors.preview,
  ]
  hotkeys.bind("mod+p", () => { pickFiles.set(true) }, { inInputs: true, description: t`Dosyaya git`, group: "MarchIDE" })
  hotkeys.bind("mod+shift+f", () => { dock?.open("search"); searchFocus.set(searchFocus.peek() + 1) }, { inInputs: true, description: t`Projede ara`, group: "MarchIDE" })
  hotkeys.bind("mod+shift+o", () => { void openSymbols() }, { inInputs: true, description: t`Dosyadaki sembole git`, group: "MarchIDE" })
  hotkeys.bind("mod+shift+s", () => { void saveAll() }, { inInputs: true, description: t`Hepsini kaydet`, group: "MarchIDE" })
  hotkeys.bind("mod+enter", () => { void buildNow(true) }, { inInputs: true, description: t`Derle ve çalıştır`, group: "MarchIDE" })
  hotkeys.bind("mod+b", () => { toggleActivity("explorer") }, { inInputs: true, description: t`Gezgini aç / kapat`, group: "MarchIDE" })
  hotkeys.bind("mod+`", () => { dock?.open("terminal") }, { inInputs: true, description: t`Terminal`, group: "MarchIDE" })

  const activityItems = computed(() => [
    { id: "explorer", label: () => t`Gezgin (Ctrl+B)`, icon: <Icon of={filesIcon} /> },
    { id: "search", label: () => t`Ara (Ctrl+Shift+F)`, icon: <Icon of={searchIcon} /> },
    ...activities().slice().sort((a, b) => (a.order ?? 20) - (b.order ?? 20)).map((a) => ({ id: `act:${a.id}`, label: a.label, icon: <Icon of={a.icon as never} />, badge: () => { const n = a.badge?.(); return typeof n === "number" ? n || null : null } })),
    ...(activities().some((a) => a.id === "scm") ? [] : [{ id: "scm-soon", label: () => t`Kaynak denetimi (git)`, icon: <Icon of={gitBranch} />, onSelect: () => toast(t`Git (march/git) bu düzende Kaynak Denetimi olarak açılır; GitHub'dan klonla, değişiklikleri işle, gönder.`) }]),
    { id: "outline", label: () => t`Ana hat`, icon: <Icon of={listIcon} /> },
  ])
  // the bar marks what is on screen (the dock says): the activity chosen last while its panel shows, else the first one
  // that shows, else none. A panel hidden any way (its group collapsed, closed, moved behind another tab) unmarks it
  const viewIds = (): string[] => activityItems().filter((x) => !("onSelect" in x)).map((x) => x.id)
  const activityShown = computed((): string | null => {
    const vis = visiblePanels(), pref = side()
    return pref && vis.has(pref) ? pref : viewIds().find((id) => vis.has(id)) ?? null
  })
  // a button opens its panel when it is hidden and hides it (its group collapses) when it shows
  const toggleActivity = (id: string | null): void => {
    const target = id ?? untrack(activityShown)
    if (!target || !dock) return
    if (untrack(visiblePanels).has(target)) { dock.collapse(target); if (untrack(side) === target) side.set(null) }
    else { side.set(target); dock.open(target) }
  }
  const status = computed((): StatusItem[] => {
    const p = project(), a = active(), errs = allProblems().filter((x) => x.error).length, warns = allProblems().length - errs
    return [
      ...(p ? [{ id: "origin", icon: p.origin === "local" ? hardDrive : database, text: originLabel(p.origin), title: p.origin === "local" ? t`Dosyalar bilgisayarındaki klasörde` : t`Dosyalar bu tarayıcının deposunda (IndexedDB)` } as StatusItem] : []),
      ...(scm.branch() ? [{ id: "branch", icon: gitBranch, text: scm.branch()! } as StatusItem] : []),
      ...Object.values(statusItems()),
      { id: "problems", icon: alertTriangle, text: t`${errs} hata · ${warns} uyarı`, tone: errs ? "danger" : warns ? "warning" : "success", onSelect: () => dock?.open("problems") } as StatusItem,
      { id: "build", text: () => (building() ? t`Derleniyor…` : lastBuildOk() === false ? t`Derleme başarısız` : lastBuildOk() ? t`Çalışıyor` : t`Hazır`), tone: () => (building() ? "info" : lastBuildOk() === false ? "danger" : "success"), onSelect: () => dock?.open("output") } as StatusItem,
      ...(a ? [{ id: "file", side: "end", text: `${kindOf(a).label} · ${relative("/", a)}` } as StatusItem] : []),
      { id: "dirty", side: "end", text: () => (anyDirty() ? t`Kaydedilmemiş değişiklik var` : t`Hepsi kaydedildi`), tone: () => (anyDirty() ? "warning" : "success"), onSelect: () => void saveAll() } as StatusItem,
    ]
  })
  return <div class="sc-playground pj-root">
    {() => (pickFiles() ? lateView((m) => { const QuickPick = m.QuickPick; return <QuickPick open={() => pickFiles()} onClose={() => pickFiles.set(false)} title="Dosyaya git" placeholder="Dosya adı (harflerin sırası yeter: mntx → main.tsx)…" items={fileItems} onPick={(path: string) => void openFile(path)} /> })() : null)}
    {() => (!!symbolItems() ? lateView((m) => { const QuickPick = m.QuickPick; return <QuickPick open={() => !!symbolItems()} onClose={() => symbolItems.set(null)} title="Sembole git" placeholder="Bileşen, işlev, değişken…" items={() => symbolItems() ?? []} empty={t`Bu dosyada adı olan bir şey yok.`} onPick={(r: { from: number; to: number }) => { const f = active(); if (f) { goTo.set({ ...goTo.peek(), [f]: r }); dock?.open(panelId(f)) } }} /> })() : null)}
    {() => (opening() ? <div class="sc-ide-loading" role="status"><Spinner decorative /><span>{t`${opening()} açılıyor…`}</span></div> : null)}
    {() => (openError() ? <div class="sc-march-ide-msg"><Alert tone="danger" title="Proje açılamadı">{openError()}</Alert></div> : null)}
    <AppUI title={() => `MarchIDE · ${project()?.title() ?? t`Proje`}`} description={() => project()?.manifest()?.description || props.ide().description || ""}
      tools={<>
        <span class="pj-project-menu"><Menu label="Proje" icon={packageBox} size="sm" items={projectMenu} /></span>
        <IconButton icon={save} size="sm" variant={() => (anyDirty() ? "primary" : "ghost")} disabled={() => !anyDirty()} label="Hepsini kaydet (Ctrl+Shift+S)" onClick={() => void saveAll()} />
        <IconButton icon={play} size="sm" variant="ghost" label="Derle ve çalıştır (Ctrl+Enter)" onClick={() => void buildNow(true)} />
        <IconButton icon={layoutIcon} size="sm" variant={() => (design.active() ? "secondary" : "ghost")} pressed={() => design.active()} label={() => (design.active() ? t`Tasarımdan çık: kod ve önizleme (Ctrl+Shift+D)` : t`Tasarım modu: sayfayı sürükle bırak tasarla (Ctrl+Shift+D)`)} onClick={() => design.toggle()} />
        <IconButton icon={refresh} size="sm" variant="ghost" label="Önizlemeyi yeniden yükle" onClick={() => host.reload()} />
      </>}
      side={<ActivityBar items={activityItems} value={activityShown} label="Etkinlikler" tooltips onChange={toggleActivity} />}
      status={<StatusBar items={status} label="Durum" />}
      panels={allPanels} presets={PRESETS} plugins={PLUGINS} commands="project" persist="sc.march-project.v3" label="MarchIDE proje" narrowTabs="bottom" api={followDock}
      onClose={(id: string) => { if (id === "design") { design.close(); return false } const path = pathOf(id); if (path) { void closeTab(path); return false } if (id.startsWith("d:")) diffs.set(diffs.peek().filter((d) => d.id !== id)); return true }}
      kit={(k: AppKit) => { kit = k; tsSvc = k.service<TypeScriptService>("typescript") ?? null; aiSvc = k.service<AiService>("ai") ?? null; kitReady.set(kitReady.peek() + 1) }} />
    {() => (open().length ? null : project() && !opening() ? <div class="pj-hint" role="note"><Icon of={fileText} /><span>Gezginden bir dosya seç ya da Ctrl+P ile ara</span></div> : null)}
  </div>
}
/** The tab groups of a layout (the dock's model). */
function groupsOf(L: unknown): { id: string; panels: string[]; active?: string }[] {
  const out: { id: string; panels: string[]; active?: string }[] = []
  const walk = (n: { kids?: unknown[]; panels?: string[]; active?: string; id?: string } | undefined): void => { if (!n) return; if (Array.isArray(n.panels)) out.push(n as never); for (const k of n.kids ?? []) walk(k as never) }
  walk((L as { root?: never }).root)
  return out
}
export { togglePin, extname, readText, untrack, h }

// The rarely used pieces of layout: "project" that load with the late panels (late.tsx): a file's diff, the bar of a
// file changed elsewhere, the zip download and the share action, and what tools/check-projects.mjs reads. What they
// use of the layout comes in as arguments (no import of its modules: see late-lib.ts).
import { untrack, t } from "march"
import { Button, Badge, toast, confirm } from "march/ui"
import { Icon } from "march/icons"
import { basename, pickFolder, canPickFolder } from "march/fs"
import type { Project, Buffer, ProjectOrigin } from "./model.ts"
import type { ProjectContext } from "./types.ts"

/** A line diff (LCS on lines; big files fall back to a plain before / after). */
export function lineDiff(a: string, b: string): { kind: " " | "-" | "+"; text: string }[] {
  const A = a.split("\n"), B = b.split("\n")
  if (A.length * B.length > 4_000_000) return [...A.map((text) => ({ kind: "-" as const, text })), ...B.map((text) => ({ kind: "+" as const, text }))]
  const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i]![j] = A[i] === B[j] ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!)
  const out: { kind: " " | "-" | "+"; text: string }[] = []
  let i = 0, j = 0
  while (i < n && j < m) { if (A[i] === B[j]) { out.push({ kind: " ", text: A[i]! }); i++; j++ } else if (L[i + 1]![j]! >= L[i]![j + 1]!) out.push({ kind: "-", text: A[i++]! }); else out.push({ kind: "+", text: B[j++]! }) }
  while (i < n) out.push({ kind: "-", text: A[i++]! })
  while (j < m) out.push({ kind: "+", text: B[j++]! })
  return out
}
export function DiffView(props: { left: string; right: string }) {
  const rows = lineDiff(props.left, props.right)
  const added = rows.filter((r) => r.kind === "+").length, removed = rows.filter((r) => r.kind === "-").length
  return <div class="pj-diff">
    <div class="pj-viewer-bar"><Badge tone="success">{`+${added}`}</Badge><Badge tone="danger">{`−${removed}`}</Badge></div>
    <div class="pj-diff-body" role="table" aria-label="Fark">{rows.map((r) => <div class={`pj-diff-row is-${r.kind === "+" ? "add" : r.kind === "-" ? "del" : "same"}`} role="row"><span class="pj-diff-mark" aria-hidden="true">{r.kind}</span><code>{r.text || " "}</code></div>)}</div>
  </div>
}

/** The bar over an editor whose file changed elsewhere while it had unsaved edits here: compare, take theirs, write mine. */
export function ConflictBar(props: { b: Buffer; project: () => Project | null; openDiff: ProjectContext["openDiff"]; icon: unknown }) {
  const b = props.b
  return () => {
    const c = b.conflict()
    if (!c) return null
    return <div class="pj-conflict" role="alert">
      <Icon of={props.icon as never} />
      <span>{c.theirs === null ? t`Bu dosya başka yerde silindi.` : t`Bu dosya başka yerde (diskte, başka sekmede) değişti; sende de kaydedilmemiş değişiklik var.`}</span>
      <span class="pj-fill" />
      {c.theirs !== null ? <Button size="sm" variant="ghost" onClick={() => props.openDiff({ title: t`${basename(b.path)}: diskteki ↔ seninki`, left: { path: b.path, text: c.theirs! }, right: { path: b.path, text: untrack(b.text) } })}>Karşılaştır</Button> : null}
      <Button size="sm" variant="ghost" onClick={() => void untrack(props.project)!.takeTheirs(b.path)}>{c.theirs === null ? t`Kapat` : t`Diskteki sürümü al`}</Button>
      <Button size="sm" variant="primary" onClick={() => void untrack(props.project)!.save(b.path, true).then(() => toast(t`Senin sürümün yazıldı`))}>Benimkini yaz</Button>
    </div>
  }
}

/** Opens a folder of the computer as the project (File System Access; asks first). */
export async function openLocal(o: { leaveOk: () => Promise<boolean>; use: (origin: ProjectOrigin, label: string) => Promise<void>; error: (msg: string) => void }): Promise<void> {
  if (!canPickFolder()) { o.error(t`Bu tarayıcı bilgisayarındaki klasörleri açamıyor (Chrome, Edge ya da Opera gerekir). Zip olarak içe aktarabilirsin.`); return }
  const go = await confirm({ title: t`Bilgisayarındaki bir klasörü aç`, message: t`Tarayıcı bir klasör seçmeni ve MarchIDE'nin o klasörü okuyup yazmasına izin vermeni isteyecek. Yalnız seçtiğin klasöre erişilir; dosyalar hiçbir yere gönderilmez. Başka bir programda yaptığın değişiklikler burada görünür.`, ok: t`Klasör seç` })
  if (!go || !(await o.leaveOk())) return
  try {
    const handle = await pickFolder({ id: "march-project", mode: "readwrite" })
    await o.use({ kind: "local", key: `local:${handle.name}-${Date.now().toString(36)}`, handle }, handle.name)
  } catch (e) { if ((e as { name?: string })?.name !== "AbortError") o.error(t`Klasör açılamadı: ${String((e as Error)?.message ?? e)}`) }
}

/** The outline panel: the symbols of the file in front; a row's click selects its name in the editor. */
export function OutlinePanel(props: { items: () => readonly { name: string; kind: string; depth: number; line: number; range: { from: number; to: number } }[]; kinds: Record<string, string>; Empty: (p: { size: string; title: string; children?: unknown }) => unknown; pick: (range: { from: number; to: number }) => void }) {
  const Empty = props.Empty, KIND_TR = props.kinds
  return <div class="pj-outline">{() => (props.items().length
    ? <ul role="tree" aria-label="Ana hat">{props.items().map((x) => <li role="treeitem"><button type="button" class="pj-outline-row" on:click={() => props.pick(x.range)}>
        <span class="pj-outline-indent" ref={(el: HTMLElement) => el.style.setProperty("inline-size", `${x.depth * 12}px`)} /><span class={`pj-outline-kind is-${x.kind.replace(/\s/g, "-")}`}>{(KIND_TR[x.kind] ?? x.kind).slice(0, 1).toUpperCase()}</span><span>{x.name}</span><span class="m-muted">{x.line}</span>
      </button></li>)}</ul>
    : <Empty size="sm" title="Ana hat yok">Kod dosyası açınca işlevleri, bileşenleri ve türleri burada görürsün.</Empty>)}</div>
}

/** What changed in an example project against the example's files: "~ changed", "+ new", "− removed". */
export async function changesFrom(p: Project, originals: ReadonlyMap<string, string>): Promise<string> {
  const now = await p.sources({ typed: true }), changed: string[] = []
  for (const [path, text] of originals) { const cur2 = now[path.slice(1)]; if (cur2 === undefined) changed.push(`− ${path.slice(1)}`); else if (cur2 !== text) changed.push(`~ ${path.slice(1)}`) }
  for (const k of Object.keys(now)) if (!originals.has("/" + k)) changed.push(`+ ${k}`)
  return t`Örneğe göre ${changed.length} değişiklik${changed.length ? ":\n  " + changed.join("\n  ") : ""}`
}
/** Downloads the project as a zip. */
export async function exportZip(p: Project): Promise<void> {
  const data = await p.exportZip()
  const a = document.createElement("a")
  a.href = URL.createObjectURL(new Blob([data as BlobPart], { type: "application/zip" }))
  a.download = `${untrack(p.manifest)?.name ?? "project"}.zip`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  toast(t`${a.download} indirildi (${(data.length / 1024).toFixed(1)} KB)`)
}
/** Shares the project: an example's link (who opens it gets their own copy), else the zip. */
export async function share(p: Project): Promise<void> {
  if (p.origin === "example") {
    const url = new URL(globalThis.location.href); url.search = ""; url.hash = ""
    await navigator.clipboard?.writeText(url.href)
    toast(t`Bağlantı kopyalandı: açan kişi örneğin kendi kopyasını alır`)
    return
  }
  // other projects travel as a zip: a link would need a server to hold the files
  const ok = await confirm({ title: t`Projeyi paylaş`, message: t`Bu proje yalnız senin tarayıcında ya da bilgisayarında. Paylaşmak için zip olarak indir ya da Kaynak Denetimi'nden GitHub'a gönder.`, ok: t`Zip olarak indir` })
  if (ok) await exportZip(p)
}

/** What checkHooks reads of the layout (its signals and actions). */
export interface CheckContext {
  project: () => Project | null; opening: () => string | null; openFile: (path: string) => Promise<void>
  problems: () => readonly { file: string; line: number; col: number; error: boolean; message: string }[]
  relative: (from: string, to: string) => string
  drawn: () => boolean; building: () => boolean; buildOk: () => boolean | null; runError: () => string | null
  panels: () => string[]; dock: () => { open(id: string): void; collapse(id: string): void; layout(): unknown } | undefined
  visible: () => ReadonlySet<string>; tabs: () => readonly { path: string }[]; bump: () => void; closeTab: (path: string) => Promise<unknown>
  themes: () => string[]; setTheme: (id: string) => void; frame: () => HTMLIFrameElement | null
  outline: () => readonly { name: string; range: { from: number; to: number } }[]; active: () => string | null
  goTo: (path: string, range: { from: number; to: number }) => void; panelId: (path: string) => string
  deps: () => Readonly<Record<string, string>>
  packages: () => Promise<{ add(spec: string): Promise<string>; remove(name: string): Promise<void>; typesReady(): Promise<void> }>
  buildFile: (path: string) => Promise<{ ok: boolean; packages: Record<string, number> } | null>
  ts: () => { complete(path: string, c: never): Promise<{ items: { label: string }[] } | null>; fixes(path: string, text: string, from: number, to: number, codes: number[]): Promise<{ edits: { text: string }[] }[]> } | null
}
/** What tools/check-projects.mjs reads in a headless browser (window.__marchProjectCheck): the project's code files,
 *  opening one (its type check starts), the problems, whether the app was drawn and its run error, the panels… Read
 *  only, except the check's own files and packages (it removes them afterwards). */
export function checkHooks(c: CheckContext) {
  return {
    files: () => (c.project()?.paths() ?? []).filter((e) => !e.dir && /\.[jt]sx?$/.test(e.path)).map((e) => e.path),
    open: (path: string) => void c.openFile(path),
    problems: () => c.problems().map((p) => `${c.relative("/", p.file)}:${p.line}:${p.col} ${p.error ? "error" : "warning"} ${p.message}`),
    drawn: () => c.drawn(),
    building: () => c.building(),
    buildOk: () => c.buildOk(),
    runError: () => c.runError(),
    /** The side panels a check opens one by one (Explorer, Search, Outline and every registered activity: Source Control…). */
    panels: () => c.panels(),
    openPanel: (id: string) => { c.dock()?.open(id) },
    /** Hides a panel the way its group's collapse button does; whether a panel is on screen (the dock's layout). */
    collapsePanel: (id: string) => { c.dock()?.collapse(id) },
    visible: (id: string) => c.visible().has(id),
    /** Open tabs (paths, in order). */
    tabs: () => c.tabs().map((t) => t.path),
    /** A new file with unsaved text in an editor tab (what a user makes with "Yeni dosya" and typing). */
    newDirty: async (path: string, text: string) => { const p = untrack(c.project)!; await p.fs.writeFile(path, ""); await c.openFile(path); p.buffers.get(path)!.text.set(text); c.bump() },
    /** Closes a tab the way its close mark does (a dirty one asks first). */
    close: (path: string) => { void c.closeTab(path) },
    /** A file's saved text. */
    saved: (path: string) => untrack(c.project)?.buffers.get(path)?.saved.peek() ?? null,
    /** A file's text as the editors hold it (typed, not saved yet; design edits are typing). */
    text: (path: string) => untrack(c.project)?.buffers.get(path)?.text.peek() ?? null,
    /** The preview toolbar's themes (ids), and choosing one as its picker does. */
    themes: () => c.themes(),
    setTheme: (id: string) => c.setTheme(id),
    /** A CSS variable as the app in the preview frame sees it (on its <html>). */
    frameVar: (name: string) => { const d = c.frame()?.contentDocument; return d ? getComputedStyle(d.documentElement).getPropertyValue(name).trim() : null },
    /** Removes a file (the check's own, afterwards). */
    remove: (path: string) => untrack(c.project)?.fs.rm(path),
    /** Writes a file as it is on disk (a CRLF file, say). */
    writeRaw: (path: string, text: string) => untrack(c.project)?.fs.writeFile(path, text),
    /** The outline of the file in front: each symbol's name and the range a pick selects. */
    outlineItems: () => c.outline().map((x) => ({ name: x.name, ...x.range })),
    /** Picks an outline item as its row's click does. */
    pickOutline: (i: number) => { const x = c.outline()[i], p = c.active(); if (x && p) { c.goTo(p, x.range); c.dock()?.open(c.panelId(p)) } },
    /** The text selected in the editor of the file in front. */
    selection: () => {
      const b = untrack(c.project)?.buffers.get(untrack(c.active) ?? "")
      const ta = [...document.querySelectorAll<HTMLTextAreaElement>("textarea.m-ced-input")].find((t) => b && t.value === untrack(b.text))
      return ta ? ta.value.slice(ta.selectionStart, ta.selectionEnd) : null
    },
    /** The project's packages (name → version); adding one as the panel's Ekle does (returns its error, "" when added); removing one. */
    packages: () => ({ ...untrack(c.deps) }),
    addPackage: async (spec: string) => (await c.packages()).add(spec),
    removePackage: async (name: string) => (await c.packages()).remove(name),
    /** Whether the packages' types reached the TS service. */
    packageTypes: async () => { await (await c.packages()).typesReady(); return true },
    /** Builds a file of the project as the entry (with the packages): whether it built, the bytes each package put in. */
    buildFile: (path: string) => c.buildFile(path),
    /** What completion offers at `caret` in `path` holding `text`: each item's label and the import line it adds. */
    complete: async (path: string, text: string, caret: number) => { const r = await c.ts()?.complete(path, { value: text, caret, before: text.slice(0, caret), forced: true, typed: "" } as never); return (r?.items ?? []).map((i) => ({ label: i.label, head: (i as { head?: string }).head ?? null })) },
    /** The Ctrl+. fixes for "cannot find name" between `from` and `to`: each fix's inserted text. */
    fixes: async (path: string, text: string, from: number, to: number) => ((await c.ts()?.fixes(path, text, from, to, [2304])) ?? []).map((x) => x.edits.map((e) => e.text).join("")),
    /** The arrangement on screen: the tree's splits (direction, weights) and groups (their panels, the one in front). */
    layout: () => { const L = c.dock()?.layout() as { root?: unknown } | null; const walk = (n: { t: string; kids?: unknown[]; sizes?: number[]; panels?: string[]; active?: string; collapsed?: boolean }): unknown => (n.t === "tabs" ? { tabs: n.panels, active: n.active, collapsed: !!n.collapsed } : { [n.t]: (n.kids ?? []).map((k, i) => ({ w: Math.round((n.sizes?.[i] ?? 0) * 100) / 100, n: walk(k as never) })) }); return L?.root ? walk(L.root as never) : null },
  }
}

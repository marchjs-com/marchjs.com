// The project's file explorer: March's TreeView over the project's file system (virtual rows, so a big repository
// stays smooth). Folders first, names in natural order; file-type icons; git status letters with folders taking the
// strongest of their files; problem counts; .gitignore'd paths dimmed; nested files (a.test.tsx and a.css under
// a.tsx). Single click opens a file in the preview tab, double click (or Enter) keeps it. Multi-select (Ctrl / Shift),
// drag to move (Alt or Ctrl while dropping: copy), cut / copy / paste, inline rename (F2), delete (to the explorer's
// undo: Ctrl+Z puts it back), new file / folder, upload (or drop files and folders from the computer), download a
// file, a folder as zip, import a zip into a folder, filter, reveal the open file, collapse all.
import { signal, computed, effect, untrack, onCleanup, batch, t } from "march"
import { IconButton, TextInput, toast, confirm, Badge, Spinner } from "march/ui"
import { TreeView, type TreeViewNode, type TreeViewApi } from "march/components/data/tree-view"
import { ContextMenu } from "march/components/overlays/context-menu"
import { Icon, plus, sparkles, folder as folderIcon, refresh, chevronsUpDown, upload, filter as filterIcon, target, x as xIcon } from "march/icons"
import { join, dirname, basename, extname, normalize, relative, walk, copy as fsCopy, zipFs, toZip, isInside, type FileSystem } from "march/fs"
import type { MenuItem } from "march/ui"
import { kindOf, FOLDER } from "./file-icons.ts"
// the quick pick comes with the late panels (late.tsx), drawn only while "Türden yeni dosya" is open
import { lateView } from "./late.tsx"
import { scm, type GitFileStatus } from "./types.ts"
import type { Project } from "./model.ts"

/** What the explorer asks of the IDE. */
export interface ExplorerHost {
  project: () => Project | null;
  /** The file in front (revealed when `follow` is on). */
  active: () => string | null;
  open(path: string, o?: { preview?: boolean; side?: boolean }): void;
  /** Problems per file (count, worst). */
  problems: () => ReadonlyMap<string, { errors: number; warnings: number }>;
  /** A file renamed or moved: its tab follows. */
  moved(from: string, to: string): void;
  /** Files deleted: their tabs close. */
  removed(paths: readonly string[]): void;
  /** "Find in folder". */
  searchIn(dir: string): void;
  /** Every "new file" starter of the file types (march/editors), for "Türden yeni dosya". */
  newFiles?(): readonly { title: string; name: string; group: string; description?: string }[];
  /** The starting text of a new file by its name (a .theme.json starts as a theme), or nothing. */
  starter?(path: string): string | undefined;
}

const GIT_LETTER: Record<GitFileStatus, string> = { modified: "M", added: "A", deleted: "D", untracked: "U", renamed: "R", conflicted: "!", ignored: "" }
const GIT_RANK: Record<GitFileStatus, number> = { conflicted: 6, modified: 5, deleted: 4, added: 3, renamed: 3, untracked: 2, ignored: 0 }
const collator = new Intl.Collator("tr", { numeric: true, sensitivity: "base" })
/** Files that sit under another of the same name (VS Code's "file nesting"): a.test.tsx, a.css, a.d.ts under a.tsx. */
const nestUnder = (name: string, siblings: ReadonlySet<string>): string | null => {
  const m = /^(.+?)\.(test|spec|stories|module)\.([cm]?[jt]sx?|css)$/.exec(name) ?? /^(.+?)\.(css|d\.ts)$/.exec(name)
  if (!m) return null
  const base = m[1]!
  for (const ext of [".tsx", ".ts", ".jsx", ".js"]) if (siblings.has(base + ext) && base + ext !== name) return base + ext
  return null
}
/** Undoable explorer steps: each knows how to take itself back. */
type Step = { label: string; undo: () => Promise<void> }
/** What a cut or copy holds. */
type Clip = { mode: "cut" | "copy"; paths: string[] }

export function Explorer(props: { host: ExplorerHost; follow: () => boolean; setFollow: (v: boolean) => void }) {
  const host = props.host
  const query = signal(""), showFilter = signal(false)
  const selected = signal<string[]>([])
  const clip = signal<Clip | null>(null)
  const renaming = signal<{ path: string; isNew?: "file" | "dir"; top: number; left: number; width: number } | null>(null)
  const busy = signal("")
  const undo: Step[] = []
  let api: TreeViewApi | undefined, box: HTMLElement | undefined
  let copyDrop = false
  // a reveal from code (the file in front, a renamed or new item) selects its row without opening anything: only the
  // user's own selection opens a file. Opening from a reveal fed a loop (reveal → open → the dock's front tab changes
  // → reveal …) that froze the page when a preview tab was replaced while another tab closed
  let revealing = false
  const reveal = (path: string): boolean => { revealing = true; try { const ok = !!api?.reveal(path); if (ok) selected.set([path]); return ok } finally { revealing = false } }

  const fs = (): FileSystem | null => host.project()?.fs ?? null
  // the nodes: built from the project's path list (live); a folder's id is its path, a file's too
  const nodes = computed((): TreeViewNode[] => {
    const p = host.project()
    if (!p) return []
    const list = p.paths(), ig = scm.isIgnored() ?? p.ignored(), git = scm.status(), probs = host.problems()
    const kids = new Map<string, { path: string; dir: boolean }[]>()
    for (const e of list) { const d = dirname(e.path); (kids.get(d) ?? kids.set(d, []).get(d)!).push(e) }
    // a folder's git status: the strongest of the files under it
    const folderGit = new Map<string, GitFileStatus>()
    for (const [path, st] of git) for (let d = dirname(path); d !== "/"; d = dirname(d)) { const cur = folderGit.get(d); if (!cur || GIT_RANK[st] > GIT_RANK[cur]) folderGit.set(d, st) }
    const folderProb = new Map<string, number>()
    for (const [path, c] of probs) if (c.errors) for (let d = dirname(path); d !== "/"; d = dirname(d)) folderProb.set(d, (folderProb.get(d) ?? 0) + c.errors)
    const meta = (path: string, dir: boolean): unknown => {
      const st = dir ? folderGit.get(path) : git.get(path)
      const pr = dir ? (folderProb.get(path) ? { errors: folderProb.get(path)!, warnings: 0 } : undefined) : probs.get(path)
      if (!st && !pr) return undefined
      return <span class="pj-ex-meta">
        {pr && (pr.errors || pr.warnings) ? <span class={pr.errors ? "pj-ex-prob is-error" : "pj-ex-prob"} title={t`${pr.errors} hata, ${pr.warnings} uyarı`}>{pr.errors || pr.warnings}</span> : null}
        {st && st !== "ignored" ? (dir ? <span class={`pj-ex-git is-${st}`} title={st}>●</span> : <span class={`pj-ex-git is-${st}`} title={st}>{GIT_LETTER[st]}</span>) : null}
      </span>
    }
    const build = (dir: string): TreeViewNode[] => {
      const entries = (kids.get(dir) ?? []).slice().sort((a, b) => (a.dir === b.dir ? collator.compare(basename(a.path), basename(b.path)) : a.dir ? -1 : 1))
      const names = new Set(entries.filter((e) => !e.dir).map((e) => basename(e.path)))
      const nested = new Map<string, string[]>()
      for (const e of entries) if (!e.dir) { const parent = nestUnder(basename(e.path), names); if (parent) (nested.get(parent) ?? nested.set(parent, []).get(parent)!).push(e.path) }
      const under = new Set([...nested.values()].flat())
      return entries.filter((e) => !under.has(e.path)).map((e): TreeViewNode => {
        const name = basename(e.path), ignored = ig(e.path, e.dir)
        if (e.dir) return { id: e.path, label: name, icon: <span class={`pj-ex-icon pj-tone-${FOLDER.tone}${ignored ? " is-ignored" : ""}`}><Icon of={folderIcon} /></span>, children: build(e.path), meta: meta(e.path, true), data: { dir: true } }
        const k = kindOf(e.path), kids2 = nested.get(name)
        return {
          id: e.path, label: name, icon: <span class={`pj-ex-icon pj-tone-${k.tone}${ignored ? " is-ignored" : ""}`}><Icon of={k.icon as never} /></span>, meta: meta(e.path, false), data: { dir: false },
          ...(kids2 ? { children: kids2.map((c): TreeViewNode => { const kk = kindOf(c); return { id: c, label: basename(c), icon: <span class={`pj-ex-icon pj-tone-${kk.tone}`}><Icon of={kk.icon as never} /></span>, meta: meta(c, false), data: { dir: false } } }) } : {}),
        }
      })
    }
    return build("/")
  })
  const isDir = (path: string): boolean => !!untrack(() => host.project()?.paths().find((e) => e.path === path)?.dir)
  /** The folder new things go into: the selected folder, a selected file's folder, else the root. */
  const targetDir = (): string => { const s = untrack(selected)[0]; return !s ? "/" : isDir(s) ? s : dirname(s) }
  const toastError = (msg: string): void => { toast(msg, { kind: "danger" }) }
  const say = (msg: string, kind: "success" | "error" | "info" = "info"): void => { kind === "error" ? toastError(msg) : toast(msg) }
  const run = async (label: string, fn: () => Promise<Step["undo"] | void>): Promise<void> => {
    busy.set(label)
    try { const back = await fn(); if (back) { undo.push({ label, undo: back }); if (undo.length > 50) undo.shift() } }
    catch (e) { say(`${label}: ${String((e as Error)?.message ?? e)}`, "error") }
    finally { busy.set("") }
  }
  /** A free name in a folder ("a.tsx" → "a kopya.tsx", "a kopya 2.tsx"). */
  const freeName = async (dir: string, name: string, word = "kopya"): Promise<string> => {
    const f = fs()!, ext = extname(name), base = name.slice(0, name.length - ext.length)
    if (!(await f.stat(join(dir, name)))) return join(dir, name)
    for (let i = 1; ; i++) { const n = join(dir, `${base} ${word}${i > 1 ? ` ${i}` : ""}${ext}`); if (!(await f.stat(n))) return n }
  }
  /** Keeps what is deleted (bytes) so Ctrl+Z can put it back. */
  const snapshot = async (path: string): Promise<{ path: string; dir: boolean; data?: Uint8Array }[]> => {
    const f = fs()!, st = await f.stat(path)
    if (!st) return []
    if (st.type !== "dir") return [{ path, dir: false, data: await f.readFile(path) }]
    const out: { path: string; dir: boolean; data?: Uint8Array }[] = [{ path, dir: true }]
    for await (const e of walk(f, path)) out.push(e.type === "dir" ? { path: e.path, dir: true } : { path: e.path, dir: false, data: await f.readFile(e.path) })
    return out
  }
  const restore = async (snap: { path: string; dir: boolean; data?: Uint8Array }[]): Promise<void> => {
    const f = fs()!
    for (const s of snap) { if (s.dir) await f.mkdir(s.path); else await f.writeFile(s.path, s.data!) }
  }

  // --- actions
  const startNew = (kind: "file" | "dir", name?: string): void => {
    const dir = targetDir()
    if (dir !== "/") api?.expand([dir])
    placeEditor({ path: join(dir, name ?? (kind === "file" ? "yeni-dosya.tsx" : "yeni-klasör")), isNew: kind })
  }
  // "Türden yeni dosya": every starter of the file types; a pick proposes its name in the name box
  const pickType = signal(false)
  const typeItems = () => (host.newFiles?.() ?? []).map((n) => ({ label: n.title, hint: `${n.group} · ${n.name}`, value: n.name }))
  const startRename = (path?: string): void => { const p = path ?? untrack(selected)[0]; if (p) placeEditor({ path: p }) }
  /** The inline name box over the row (or, for a new item, over its folder's first row). */
  const placeEditor = (o: { path: string; isNew?: "file" | "dir" }): void => {
    queueMicrotask(() => {
      const row = box?.querySelector<HTMLElement>(`.m-tv-row[data-id="${CSS.escape(o.isNew ? dirname(o.path) : o.path)}"]`)
      const tree = box?.querySelector<HTMLElement>(".m-tv")
      const at = row?.getBoundingClientRect(), base = box?.getBoundingClientRect()
      const top = at && base ? at.top - base.top + (o.isNew ? at.height : 0) : 4
      const left = at && base ? at.left - base.left + 24 : 8
      renaming.set({ ...o, top: Math.max(0, top), left, width: Math.max(140, (tree?.clientWidth ?? 220) - left - 8) })
    })
  }
  const commitName = async (value: string): Promise<void> => {
    const r = untrack(renaming)
    renaming.set(null)
    const f = fs()
    if (!r || !f) return
    const name = value.trim()
    if (!name || name === basename(r.path) && !r.isNew) return
    if (/[\\:*?"<>|]/.test(name) || name === "." || name === "..") { say(t`"${name}" bir dosya adı olamaz`, "error"); return }
    const to = join(dirname(r.path), name)
    if (await f.stat(to)) { say(t`${relative("/", to)} zaten var`, "error"); return }
    if (r.isNew === "file") {
      await run(t`Yeni dosya`, async () => { await f.writeFile(to, host.starter?.(to) ?? ""); host.open(to, { preview: false }); return () => f.rm(to) })
    } else if (r.isNew === "dir") {
      await run(t`Yeni klasör`, async () => { await f.mkdir(to); return () => f.rm(to, { recursive: true }) })
    } else {
      await run(t`Yeniden adlandır`, async () => { await f.rename(r.path, to); host.moved(r.path, to); return async () => { await f.rename(to, r.path); host.moved(to, r.path) } })
    }
    queueMicrotask(() => reveal(to))
  }
  const remove = async (paths = untrack(selected)): Promise<void> => {
    const f = fs()
    if (!f || !paths.length) return
    const ok = await confirm({ title: paths.length > 1 ? t`${paths.length} öğe silinsin mi?` : t`${basename(paths[0]!)} silinsin mi?`, message: t`Gezginde Ctrl+Z ile geri alabilirsin.`, danger: true, ok: t`Sil` })
    if (!ok) return
    await run(t`Sil`, async () => {
      // a path inside another selected folder goes with it
      const top = paths.filter((p) => !paths.some((q) => q !== p && isInside(p, q)))
      const snaps = (await Promise.all(top.map(snapshot))).flat()
      for (const p of top) await f.rm(p, { recursive: true })
      host.removed(top)
      return () => restore(snaps)
    })
  }
  const paste = async (into = targetDir()): Promise<void> => {
    const c = untrack(clip), f = fs()
    if (!c || !f) return
    await run(c.mode === "cut" ? t`Taşı` : t`Yapıştır`, async () => {
      const made: [string, string][] = []
      for (const src of c.paths) {
        if (c.mode === "cut" && (dirname(src) === into || isInside(into, src))) continue
        const to = c.mode === "cut" ? join(into, basename(src)) : await freeName(into, basename(src))
        if (c.mode === "cut") { if (await f.stat(to)) { say(t`${relative("/", to)} zaten var`, "error"); continue } await f.rename(src, to); host.moved(src, to) }
        else await fsCopy(f, src, f, to)
        made.push([src, to])
      }
      if (c.mode === "cut") clip.set(null)
      return async () => { for (const [src, to] of made.reverse()) { if (c.mode === "cut") { await f.rename(to, src); host.moved(to, src) } else await f.rm(to, { recursive: true }) } }
    })
  }
  const duplicate = async (path: string): Promise<void> => {
    const f = fs(); if (!f) return
    await run(t`Çoğalt`, async () => { const to = await freeName(dirname(path), basename(path)); await fsCopy(f, path, f, to); queueMicrotask(() => reveal(to)); return () => f.rm(to, { recursive: true }) })
  }
  const move = async (ids: string[], targetId: string, pos: "before" | "after" | "inside"): Promise<void> => {
    const f = fs(); if (!f) return
    const into = pos === "inside" && isDir(targetId) ? targetId : dirname(targetId)
    const copying = copyDrop
    await run(copying ? t`Kopyala` : t`Taşı`, async () => {
      const made: [string, string][] = []
      for (const src of ids.filter((p) => !ids.some((q) => q !== p && isInside(p, q)))) {
        if (!copying && dirname(src) === into) continue
        const to = copying ? await freeName(into, basename(src)) : join(into, basename(src))
        if (!copying && await f.stat(to)) { say(t`${relative("/", to)} zaten var`, "error"); continue }
        if (copying) await fsCopy(f, src, f, to); else { await f.rename(src, to); host.moved(src, to) }
        made.push([src, to])
      }
      return async () => { for (const [src, to] of made.reverse()) { if (copying) await f.rm(to, { recursive: true }); else { await f.rename(to, src); host.moved(to, src) } } }
    })
    // the tree showed the move at once: the file system's list replaces it (sorted, as it really is)
    host.project()?.version.set(untrack(() => host.project()!.version()) + 1)
  }
  const undoLast = async (): Promise<void> => {
    const step = undo.pop()
    if (!step) { say(t`Geri alınacak bir gezgin adımı yok`); return }
    try { await step.undo(); say(t`Geri alındı: ${step.label}`) } catch (e) { say(t`Geri alınamadı: ${String((e as Error)?.message ?? e)}`, "error") }
  }
  // --- the computer's files: upload (picker or drop), download, zip
  const writeFiles = async (dir: string, list: { path: string; data: Uint8Array }[]): Promise<void> => {
    const f = fs(); if (!f || !list.length) return
    await run(t`${list.length} dosya yükle`, async () => {
      const made: string[] = []
      for (const it of list) { const to = join(dir, it.path); await f.writeFile(to, it.data); made.push(to) }
      say(t`${list.length} dosya eklendi`, "success")
      return async () => { for (const p of made) await f.rm(p) }
    })
  }
  const pickUpload = (dir = targetDir()): void => {
    const input = document.createElement("input")
    input.type = "file"; input.multiple = true
    input.addEventListener("change", () => void (async () => {
      const list = await Promise.all([...(input.files ?? [])].map(async (file) => ({ path: file.name, data: new Uint8Array(await file.arrayBuffer()) })))
      await writeFiles(dir, list)
    })())
    input.click()
  }
  const readEntry = async (entry: FileSystemEntry, base: string, out: { path: string; data: Uint8Array }[]): Promise<void> => {
    if (entry.isFile) {
      const file = await new Promise<File>((res, rej) => (entry as FileSystemFileEntry).file(res, rej))
      out.push({ path: join(base, file.name).slice(1), data: new Uint8Array(await file.arrayBuffer()) })
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader()
      for (;;) {
        const batch2 = await new Promise<FileSystemEntry[]>((res, rej) => reader.readEntries(res, rej))
        if (!batch2.length) break
        for (const e of batch2) await readEntry(e, join(base, entry.name), out)
      }
    }
  }
  const dropFromComputer = async (e: DragEvent): Promise<void> => {
    const items = [...(e.dataTransfer?.items ?? [])].map((i) => i.webkitGetAsEntry?.()).filter((x): x is FileSystemEntry => !!x)
    if (!items.length) return
    const row = (e.target as Element).closest<HTMLElement>(".m-tv-row")
    const id = row?.dataset["id"]
    const dir = id ? (isDir(id) ? id : dirname(id)) : "/"
    const out: { path: string; data: Uint8Array }[] = []
    for (const it of items) await readEntry(it, "/", out)
    // a single zip dropped: offer to unpack it
    if (out.length === 1 && /\.zip$/i.test(out[0]!.path) && await confirm({ title: t`${out[0]!.path} açılsın mı?`, message: t`Zip'in içindekiler bu klasöre çıkarılır. Hayır: zip dosya olarak eklenir.`, ok: t`Aç`, cancel: t`Dosya olarak ekle` })) {
      await importZip(out[0]!.data, dir); return
    }
    await writeFiles(dir, out)
  }
  const download = async (path: string): Promise<void> => {
    const f = fs(); if (!f) return
    const dir = isDir(path)
    const data = dir ? await toZip(f, path, { folder: basename(path) || "project" }) : await f.readFile(path)
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([data as BlobPart], { type: dir ? "application/zip" : "application/octet-stream" }))
    a.download = dir ? `${basename(path) || "project"}.zip` : basename(path)
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
  }
  const importZip = async (bytes: Uint8Array, dir: string): Promise<void> => {
    const f = fs(); if (!f) return
    await run(t`Zip'i aç`, async () => {
      const z = await zipFs(bytes, { strip: true }), made: string[] = []
      for await (const e of walk(z, "/")) if (e.type === "file") { const to = join(dir, e.path); await f.writeFile(to, await z.readFile(e.path)); made.push(to) }
      say(t`${made.length} dosya çıkarıldı`, "success")
      return async () => { for (const p of made) await f.rm(p) }
    })
  }
  const pickZip = (dir = targetDir()): void => {
    const input = document.createElement("input")
    input.type = "file"; input.accept = ".zip,application/zip"
    input.addEventListener("change", () => void (async () => { const file = input.files?.[0]; if (file) await importZip(new Uint8Array(await file.arrayBuffer()), dir) })())
    input.click()
  }
  const copyText = (text: string, what: string): void => { void navigator.clipboard?.writeText(text).then(() => say(t`${what} kopyalandı`)) }

  // --- the context menu
  const menuFor = (target: Element): MenuItem[] => {
    const row = target.closest<HTMLElement>(".m-tv-row"), id = row?.dataset["id"]
    if (id && !untrack(selected).includes(id)) { api?.select([id]); selected.set([id]) }
    const sel = untrack(selected), one = sel.length === 1 ? sel[0]! : null, dir = one ? isDir(one) : true
    const into = one ? (dir ? one : dirname(one)) : "/"
    return [
      ...(one && !dir ? [{ label: t`Aç`, onSelect: () => host.open(one, { preview: false }) }, { label: t`Yanda aç`, shortcut: "Ctrl+Enter", onSelect: () => host.open(one, { side: true }) }, "-" as const] : []),
      { label: t`Yeni dosya`, shortcut: "", icon: plus, onSelect: () => startNew("file") },
      ...(host.newFiles ? [{ label: t`Türden yeni dosya…`, icon: sparkles, onSelect: () => pickType.set(true) }] : []),
      { label: t`Yeni klasör`, icon: folderIcon, onSelect: () => startNew("dir") },
      { label: t`Dosya yükle…`, icon: upload, onSelect: () => pickUpload(into) },
      { label: t`Zip'i buraya aç…`, onSelect: () => pickZip(into) },
      "-",
      { label: t`Kes`, shortcut: "Ctrl+X", disabled: !sel.length, onSelect: () => clip.set({ mode: "cut", paths: sel }) },
      { label: t`Kopyala`, shortcut: "Ctrl+C", disabled: !sel.length, onSelect: () => clip.set({ mode: "copy", paths: sel }) },
      { label: t`Yapıştır`, shortcut: "Ctrl+V", disabled: !untrack(clip), onSelect: () => void paste(into) },
      { label: t`Çoğalt`, disabled: !one, onSelect: () => one && void duplicate(one) },
      "-",
      { label: t`Yeniden adlandır`, shortcut: "F2", disabled: !one, onSelect: () => startRename(one ?? undefined) },
      { label: sel.length > 1 ? t`${sel.length} öğeyi sil` : t`Sil`, shortcut: "Delete", danger: true, disabled: !sel.length, onSelect: () => void remove(sel) },
      "-",
      { label: dir ? t`Klasörü zip olarak indir` : t`İndir`, disabled: !one && sel.length > 0, onSelect: () => void download(one ?? "/") },
      { label: t`Yolu kopyala`, disabled: !one, onSelect: () => one && copyText(one, t`Yol`) },
      { label: t`Göreli yolu kopyala`, disabled: !one, onSelect: () => one && copyText(relative("/", one), t`Göreli yol`) },
      ...(dir ? [{ label: t`Klasörde ara…`, onSelect: () => host.searchIn(into) }] : []),
      { label: t`Geri al`, shortcut: "Ctrl+Z", disabled: !undo.length, onSelect: () => void undoLast() },
    ]
  }
  const onKey = (e: KeyboardEvent): void => {
    if ((e.target as Element).closest("input, textarea")) return
    const mod = e.ctrlKey || e.metaKey, sel = untrack(selected)
    if (e.key === "F2") { e.preventDefault(); startRename() }
    else if (e.key === "Delete" || (e.key === "Backspace" && e.metaKey)) { e.preventDefault(); void remove() }
    else if (mod && e.key.toLowerCase() === "c" && sel.length) { e.preventDefault(); clip.set({ mode: "copy", paths: sel }) }
    else if (mod && e.key.toLowerCase() === "x" && sel.length) { e.preventDefault(); clip.set({ mode: "cut", paths: sel }) }
    else if (mod && e.key.toLowerCase() === "v") { e.preventDefault(); void paste() }
    else if (mod && e.key.toLowerCase() === "z") { e.preventDefault(); void undoLast() }
    else if (mod && e.key === "Enter" && sel[0] && !isDir(sel[0])) { e.preventDefault(); host.open(sel[0], { side: true }) }
    else if (e.key === "Escape" && untrack(clip)) clip.set(null)
  }
  // Alt or Ctrl held while dropping: a copy
  const mods = (e: KeyboardEvent | PointerEvent): void => { copyDrop = e.altKey || e.ctrlKey || e.metaKey }
  addEventListener("keydown", mods, true); addEventListener("keyup", mods, true); addEventListener("pointermove", mods, true)
  onCleanup(() => { removeEventListener("keydown", mods, true); removeEventListener("keyup", mods, true); removeEventListener("pointermove", mods, true) })
  // follow the file in front: its folders open, its row selected and scrolled into view
  effect(() => {
    const a = host.active(), on = props.follow()
    void nodes()
    if (!a || !on) return
    queueMicrotask(() => { reveal(a) })
  })
  // a cut item is drawn faded
  effect(() => {
    const c = clip()
    for (const el of box?.querySelectorAll(".pj-ex-cut") ?? []) el.classList.remove("pj-ex-cut")
    if (c?.mode === "cut") for (const p of c.paths) box?.querySelector(`.m-tv-row[data-id="${CSS.escape(p)}"]`)?.classList.add("pj-ex-cut")
  })

  return <div class="pj-explorer" ref={(el: HTMLElement) => { box = el }} on:keydown={onKey}
    on:dragover={(e: DragEvent) => { if (e.dataTransfer?.types.includes("Files")) { e.preventDefault(); (e.currentTarget as HTMLElement).classList.add("is-drop") } }}
    on:dragleave={(e: DragEvent) => { if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) (e.currentTarget as HTMLElement).classList.remove("is-drop") }}
    on:drop={(e: DragEvent) => { if (!e.dataTransfer?.types.includes("Files")) return; e.preventDefault(); (e.currentTarget as HTMLElement).classList.remove("is-drop"); void dropFromComputer(e) }}>
    {() => (pickType() ? lateView((m) => { const QuickPick = m.QuickPick; return <QuickPick open={() => pickType()} onClose={() => pickType.set(false)} title="Türden yeni dosya" placeholder="Tema, animasyon, akış, çeviri, altyazı, LED…" items={typeItems} empty={t`Kayıtlı dosya türü yok.`}
      onPick={(name: string) => { pickType.set(false); startNew("file", name) }} /> })() : null)}
    <div class="pj-ex-head">
      <span class="pj-ex-title">{() => host.project()?.title() ?? "Proje"}</span>
      {() => (busy() ? <Spinner size="sm" label={busy()} /> : null)}
      <span class="pj-fill" />
      <IconButton icon={plus} size="sm" variant="ghost" label="Yeni dosya" onClick={() => startNew("file")} />
      {host.newFiles ? <IconButton icon={sparkles} size="sm" variant="ghost" label="Türden yeni dosya (tema, animasyon, akış, çeviri…)" onClick={() => pickType.set(true)} /> : null}
      <IconButton icon={folderIcon} size="sm" variant="ghost" label="Yeni klasör" onClick={() => startNew("dir")} />
      <IconButton icon={upload} size="sm" variant="ghost" label="Bilgisayardan dosya yükle" onClick={() => pickUpload()} />
      <IconButton icon={filterIcon} size="sm" variant="ghost" pressed={showFilter} label="Süz" onClick={() => { showFilter.set(!showFilter.peek()); if (!showFilter.peek()) query.set("") }} />
      <IconButton icon={target} size="sm" variant="ghost" pressed={props.follow} label="Açık dosyayı gezginde göster" onClick={() => props.setFollow(!props.follow())} />
      <IconButton icon={refresh} size="sm" variant="ghost" label="Yenile" onClick={() => { const p = host.project(); if (p) p.version.set(p.version.peek() + 1) }} />
      <IconButton icon={chevronsUpDown} size="sm" variant="ghost" label="Hepsini kapat" onClick={() => api?.collapseAll()} />
    </div>
    {() => (showFilter() ? <div class="pj-ex-filter"><TextInput value={query} placeholder="Dosya adına göre süz…" aria-label="Süz" autofocus onKeyDown={(e: KeyboardEvent) => { if (e.key === "Escape") { query.set(""); showFilter.set(false) } }} /></div> : null)}
    <ContextMenu label="Dosya işlemleri" items={menuFor} class="pj-ex-tree">
      {() => (host.project() ? <TreeView nodes={nodes} height="fill" rowHeight={26} selection="multiple" draggable search={query} label="Proje dosyaları"
        api={(a: TreeViewApi) => { api = a }}
        onSelect={(ids: string[]) => { selected.set(ids); if (!revealing && ids.length === 1 && !isDir(ids[0]!)) host.open(ids[0]!, { preview: true }) }}
        onActivate={(n: TreeViewNode) => { if (!(n.data as { dir: boolean }).dir) host.open(n.id, { preview: false }) }}
        canDrop={(_ids: string[], target: TreeViewNode, pos: string) => pos !== "inside" || !!(target.data as { dir: boolean }).dir}
        onMove={(ids: string[], targetId: string, pos: "before" | "after" | "inside") => void move(ids, targetId, pos)}
        labels={{ empty: t`Bu proje boş: yeni bir dosya ekle ya da bilgisayarından sürükle`, noMatch: (q: string) => t`"${q}" adında dosya yok` }} /> : <div class="pj-empty">Proje açılıyor…</div>)}
    </ContextMenu>
    {() => {
      const r = renaming()
      if (!r) return null
      const initial = r.isNew ? basename(r.path) : basename(r.path)
      return <div class="pj-ex-rename" ref={(el: HTMLElement) => { el.style.setProperty("inset-block-start", `${r.top}px`); el.style.setProperty("inset-inline-start", `${r.left}px`); el.style.setProperty("inline-size", `${r.width}px`) }}>
        <TextInput value={initial} aria-label={r.isNew === "dir" ? t`Klasör adı` : r.isNew ? t`Dosya adı` : t`Yeni ad`} autofocus
          ref={(inp: HTMLInputElement) => queueMicrotask(() => { inp.focus(); const dot = initial.lastIndexOf("."); inp.setSelectionRange?.(0, dot > 0 ? dot : initial.length) })}
          onKeyDown={(e: KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); void commitName((e.target as HTMLInputElement).value) } else if (e.key === "Escape") { e.preventDefault(); renaming.set(null) } }}
          onBlur={(e: FocusEvent) => { if (untrack(renaming) === r) void commitName((e.target as HTMLInputElement).value) }} />
      </div>
    }}
    {() => (clip() ? <div class="pj-ex-clip" role="status"><Badge tone="info">{clip()!.mode === "cut" ? t`Kesildi` : t`Kopyalandı`}</Badge><span>{t`${clip()!.paths.length} öğe · yapıştırmak için bir klasör seç, Ctrl+V`}</span><IconButton icon={xIcon} size="sm" variant="ghost" label="Bırak" onClick={() => clip.set(null)} /></div> : null)}
  </div>
}

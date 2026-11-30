// A March Project open in MarchIDE (layout: "project"): its files on a march/fs FileSystem, wherever they come from —
// an example of the examples repository (copied once into this browser's IndexedDB, so the user's edits stay), a
// folder on the user's disk (File System Access; the browser's permission, after our own explanation), a zip, or a new
// empty project. The model keeps the file list (live: every change, also one made outside, reaches it), the open
// files' texts (what is typed, what is saved, the etag read), external-change conflicts and the recent projects.
import { signal, batch, untrack } from "march";
type Signal<T> = ReturnType<typeof signal<T>>;
import { fromDisk, toDisk, type Eol } from "./text.ts"
import {
  idbFs, deleteIdbFs, memoryFs, localFs, zipFs, toZip, walk, gitignore, readText, readTextOr, saveChecked, etag, join,
  dirname, basename, extname, normalize, rememberFolder, recallFolder, folderPermission, FsError,
  type FileSystem, type IgnoreFn, type DirHandle, type FsChange,
} from "march/fs";

/** march.project.json: what the project is and how it runs. */
export interface ProjectManifest {
  name: string;
  title?: string;
  description?: string;
  /** "website", "app"… */
  kind?: string;
  /** The file whose default export is the app (default src/main.tsx). */
  entry?: string;
  /** The real backend's base URL; empty: the mock adapter. */
  backend?: { url?: string };
  features?: string[];
  tags?: string[];
  /** Seed data of the mock adapter (a file of the project). */
  mock?: { seed?: string };
  blocks?: string[];
  /** Third-party packages: name → exact version (ESM from jsDelivr, put into the bundle; the Paketler panel). */
  dependencies?: Record<string, string>;
}
/** Where a project's files come from. */
export type ProjectOrigin =
  | { kind: "example"; id: string; files: { name: string; code: string }[] }
  | { kind: "browser"; key: string }
  | { kind: "local"; key: string; handle: DirHandle }
  | { kind: "zip"; name: string; bytes: Uint8Array }
  | { kind: "new"; name: string; files?: Record<string, string> };

/** A file open in an editor: what is typed (`text`), what is on disk (`saved`), the etag it was read at, a conflict. */
export interface Buffer {
  path: string;
  text: Signal<string>;
  saved: Signal<string>;
  etag: string | undefined;
  /** The file changed on its side while it had unsaved edits here: the other side's text (null: deleted). */
  conflict: Signal<{ theirs: string | null } | null>;
  /** Binary (an image, a font…): not edited as text. */
  binary: boolean;
  /** The file's line ending: the editor's text is LF (text.ts), saved back in this one. */
  eol: Eol;
}
/** A file's text as the editor holds it (LF: text.ts), whatever its line ending on disk. */
export const readLf = async (fs: FileSystem, path: string): Promise<string> => fromDisk(await readText(fs, path)).text
/** A row of the recent projects list. */
export interface Recent { key: string; title: string; kind: ProjectOrigin["kind"]; at: number; id?: string }

const RECENTS = "sc.project.recents"
const dec = new TextDecoder("utf-8", { fatal: true })
/** Paths whose files are binary by their extension (never decoded as text). */
const BINARY = /\.(png|jpe?g|gif|webp|avif|ico|bmp|woff2?|ttf|otf|mp3|wav|ogg|m4a|flac|mp4|webm|mov|pdf|zip|gz|wasm)$/i
export const isBinaryPath = (p: string): boolean => BINARY.test(p)
/** What `walk` skips in the explorer and search unless asked: git internals and installed packages. */
const ALWAYS: IgnoreFn = (p, isDir) => !!isDir && /(^|\/)(\.git|node_modules)$/.test(p)

export function readRecents(): Recent[] {
  try { return JSON.parse(localStorage.getItem(RECENTS) ?? "[]") as Recent[] } catch { return [] }
}
function pushRecent(r: Recent): void {
  try { localStorage.setItem(RECENTS, JSON.stringify([r, ...readRecents().filter((x) => x.key !== r.key)].slice(0, 12))) } catch { /* private mode */ }
}
export function forgetRecent(key: string): void {
  try { localStorage.setItem(RECENTS, JSON.stringify(readRecents().filter((x) => x.key !== key))) } catch { /* private mode */ }
  void rememberFolder(key, null).catch(() => {})
}

/** The project's storage key in this browser: an example's id (projects/landing-product) or a name made unique. */
const exampleKey = (id: string): string => `example:${id}`

export interface Project {
  /** Its key (recents, layout, IndexedDB). */
  key: string;
  origin: ProjectOrigin["kind"];
  fs: FileSystem;
  title: Signal<string>;
  manifest: Signal<ProjectManifest | null>;
  /** Every path (files and folders, sorted), minus .git / node_modules; live. */
  paths: Signal<readonly { path: string; dir: boolean }[]>;
  /** .gitignore of the root, as a test (the explorer greys what it says). */
  ignored: Signal<IgnoreFn>;
  /** Bumped on every change (the explorer and search re-read). */
  version: Signal<number>;
  /** The open files' buffers. */
  buffers: Map<string, Buffer>;
  open(path: string): Promise<Buffer>;
  /** Saves a buffer (checked: a change made outside since it was read is a conflict, not overwritten). */
  save(path: string, force?: boolean): Promise<"saved" | "conflict" | "same">;
  /** Drops a buffer's edits (back to what is saved). */
  revert(path: string): void;
  /** Takes the other side of a conflict. */
  takeTheirs(path: string): Promise<void>;
  dirty: () => string[];
  /** Files read as text for the build: the open buffers' typed or saved text over the disk's. */
  sources(opts?: { typed?: boolean }): Promise<Record<string, string>>;
  /** Puts the example's original files back (an example only). */
  reset?(): Promise<void>;
  exportZip(): Promise<Uint8Array>;
  /** The changes the watcher saw last (for the status bar / output). */
  lastExternal: Signal<FsChange | null>;
  dispose(): void;
}

/** Writes the given files into a file system (the parents made). */
async function seed(fs: FileSystem, files: { name: string; code: string }[]): Promise<void> {
  for (const f of files) await fs.writeFile(normalize(f.name), f.code)
}

/** Opens a project from its origin: the file system, its manifest, the file list, the watcher. */
export async function openProject(o: ProjectOrigin): Promise<Project> {
  let fs: FileSystem, key: string, title: string
  let dispose = (): void => {}
  if (o.kind === "example") {
    key = exampleKey(o.id)
    // the user's copy in this browser: seeded from the example once, then theirs (edits kept across visits)
    const store = idbFs(key)
    await store.ready
    const seededKey = `sc.project.seeded:${o.id}`
    const marker = o.files.map((f) => `${f.name}:${f.code.length}`).join("|")
    let seeded: string | null = null
    try { seeded = localStorage.getItem(seededKey) } catch { /* private mode */ }
    if (!seeded || !(await store.stat("/march.project.json"))) {
      await seed(store, o.files)
      try { localStorage.setItem(seededKey, marker) } catch { /* private mode */ }
    }
    fs = store; dispose = () => store.close()
    title = o.id.split("/").pop() ?? o.id
  } else if (o.kind === "browser") {
    const store = idbFs(o.key); await store.ready
    fs = store; key = o.key; title = o.key.replace(/^project:/, ""); dispose = () => store.close()
  } else if (o.kind === "local") {
    fs = localFs(o.handle); key = o.key; title = o.handle.name
    await rememberFolder(key, o.handle).catch(() => {})
  } else if (o.kind === "zip") {
    // a zip is unpacked into a new browser project (its edits are kept like any other)
    key = `project:${o.name.replace(/\.zip$/i, "")}-${Date.now().toString(36)}`
    const store = idbFs(key); await store.ready
    const z = await zipFs(o.bytes, { strip: true })
    for await (const e of walk(z, "/")) if (e.type === "file") await store.writeFile(e.path, await z.readFile(e.path))
    fs = store; title = o.name.replace(/\.zip$/i, ""); dispose = () => store.close()
  } else {
    key = `project:${o.name}-${Date.now().toString(36)}`
    const store = idbFs(key); await store.ready
    for (const [p, code] of Object.entries(o.files ?? starter(o.name))) await store.writeFile(normalize(p), code)
    fs = store; title = o.name; dispose = () => store.close()
  }
  const manifest = signal<ProjectManifest | null>(null)
  const paths = signal<readonly { path: string; dir: boolean }[]>([])
  const ignored = signal<IgnoreFn>(() => false)
  const version = signal(0)
  const lastExternal = signal<FsChange | null>(null)
  const titleSig = signal(title)
  const buffers = new Map<string, Buffer>()

  const readManifest = async (): Promise<void> => {
    const text = await readTextOr(fs, "/march.project.json", "")
    if (!text) { manifest.set(null); return }
    try {
      const m = JSON.parse(text) as ProjectManifest
      manifest.set(m)
      if (m.title || m.name) titleSig.set(m.title || m.name)
    } catch { /* a half-typed manifest: the last good one stays */ }
  }
  const readList = async (): Promise<void> => {
    const ig = gitignore(await readTextOr(fs, "/.gitignore", ""))
    const out: { path: string; dir: boolean }[] = []
    for await (const e of walk(fs, "/", { ignore: ALWAYS })) out.push({ path: e.path, dir: e.type === "dir" })
    batch(() => { ignored.set(ig); paths.set(out); version.set(version.peek() + 1) })
  }
  await Promise.all([readManifest(), readList()])

  // the watcher: the list follows every change; an open file changed outside reloads, or becomes a conflict when it
  // has edits here
  let listTimer: ReturnType<typeof setTimeout> | undefined
  const off = fs.watch?.("/", (changes) => {
    clearTimeout(listTimer)
    listTimer = setTimeout(() => void readList(), 60)
    for (const c of changes) {
      if (c.path === "/march.project.json") void readManifest()
      if (c.external) lastExternal.set(c)
      const b = buffers.get(c.path)
      if (!b || !c.external) continue
      void (async () => {
        const st = await fs.stat(c.path)
        if (etag(st) === b.etag) return
        const theirs = st ? await readLf(fs, c.path).catch(() => null) : null
        if (untrack(b.text) === untrack(b.saved)) {
          // no edits here: take theirs quietly
          if (theirs !== null) batch(() => { b.saved.set(theirs); b.text.set(theirs) })
          b.etag = etag(st)
          if (theirs === null) b.conflict.set({ theirs: null })
        } else b.conflict.set({ theirs })
      })()
    }
  }) ?? (() => {})

  const open = async (path: string): Promise<Buffer> => {
    const p = normalize(path)
    const known = buffers.get(p)
    if (known) return known
    const st = await fs.stat(p)
    let text = "", binary = isBinaryPath(p), eol: Eol = "\n"
    if (st && !binary) {
      const bytes = await fs.readFile(p)
      try { ({ text, eol } = fromDisk(dec.decode(bytes))) } catch { binary = true }
    }
    const b: Buffer = { path: p, text: signal(text), saved: signal(text), etag: etag(st), conflict: signal(null), binary, eol }
    buffers.set(p, b)
    return b
  }
  const save = async (path: string, force = false): Promise<"saved" | "conflict" | "same"> => {
    const b = buffers.get(normalize(path))
    if (!b || b.binary) return "same"
    const text = untrack(b.text)
    if (!force && text === untrack(b.saved) && !untrack(b.conflict)) return "same"
    if (force) {
      await fs.writeFile(b.path, toDisk(text, b.eol))
      b.etag = etag(await fs.stat(b.path))
      batch(() => { b.saved.set(text); b.conflict.set(null) })
      return "saved"
    }
    const r = await saveChecked(fs, b.path, toDisk(text, b.eol), b.etag)
    if (!r.ok) {
      b.conflict.set({ theirs: r.theirs ? fromDisk(new TextDecoder().decode(r.theirs)).text : null })
      return "conflict"
    }
    b.etag = r.etag
    batch(() => { b.saved.set(text); b.conflict.set(null) })
    return "saved"
  }
  const revert = (path: string): void => { const b = buffers.get(normalize(path)); if (b) batch(() => b.text.set(untrack(b.saved))) }
  const takeTheirs = async (path: string): Promise<void> => {
    const b = buffers.get(normalize(path))
    if (!b) return
    const st = await fs.stat(b.path)
    const theirs = st ? await readLf(fs, b.path) : ""
    b.etag = etag(st)
    batch(() => { b.saved.set(theirs); b.text.set(theirs); b.conflict.set(null) })
  }
  const dirty = (): string[] => [...buffers.values()].filter((b) => b.text() !== b.saved()).map((b) => b.path)
  const sources = async (opts: { typed?: boolean } = {}): Promise<Record<string, string>> => {
    const out: Record<string, string> = {}
    for (const e of untrack(paths)) {
      if (e.dir || isBinaryPath(e.path) || !/\.(tsx?|jsx?|css|json|md|txt|svg)$/.test(e.path)) continue
      const b = buffers.get(e.path)
      out[e.path.slice(1)] = b ? untrack(opts.typed ? b.text : b.saved) : await readLf(fs, e.path).catch(() => "")
    }
    return out
  }
  pushRecent({ key, title: untrack(titleSig), kind: o.kind, at: Date.now(), ...(o.kind === "example" ? { id: o.id } : {}) })
  const project: Project = {
    key, origin: o.kind, fs, title: titleSig, manifest, paths, ignored, version, buffers, open, save, revert, takeTheirs, dirty, sources,
    exportZip: () => toZip(fs, "/", { ignore: ALWAYS, folder: untrack(manifest)?.name ?? basename(key) }),
    lastExternal,
    dispose: () => { off(); clearTimeout(listTimer); dispose() },
  }
  if (o.kind === "example") {
    const files = o.files
    project.reset = async () => {
      for (const e of [...untrack(paths)].reverse()) await fs.rm(e.path, { recursive: true }).catch(() => {})
      await seed(fs, files)
      for (const b of buffers.values()) { const t = fromDisk(await readTextOr(fs, b.path, "")).text; b.etag = etag(await fs.stat(b.path)); batch(() => { b.saved.set(t); b.text.set(t); b.conflict.set(null) }) }
      await readList()
    }
  }
  return project
}

/** Reopens a recent project: a browser one at once; a local folder after its permission (null: not granted yet). */
export async function reopen(r: Recent, ask = false): Promise<ProjectOrigin | "denied" | null> {
  if (r.kind === "local") {
    const handle = await recallFolder(r.key)
    if (!handle) return null
    const p = await folderPermission(handle, "readwrite", ask)
    return p === "granted" ? { kind: "local", key: r.key, handle } : "denied"
  }
  if (r.kind === "example") return null
  return { kind: "browser", key: r.key }
}
/** Deletes a browser project's files for good. */
export const deleteProject = (key: string): Promise<void> => deleteIdbFs(key)

/** The files of a new project: a manifest, an entry, a stylesheet, a readme and a .gitignore. */
export function starter(name: string): Record<string, string> {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "my-project"
  return {
    "march.project.json": JSON.stringify({ name: id, title: name, description: "", kind: "app", entry: "src/main.tsx", features: [], tags: [] }, null, 2) + "\n",
    "README.md": `# ${name}\n\nA March Project. \`src/main.tsx\` is the app: its default export is drawn in the preview.\n`,
    ".gitignore": "node_modules/\ndist/\n",
    "src/main.tsx": `// The app: MarchIDE draws this file's default export in the preview.\nimport "./styles.css"\nimport { Button, Card } from "march/ui"\n\nexport default function App() {\n  let $count = 0\n  return <main class="app">\n    <Card title="${name.replace(/"/g, "")}">\n      <Button on:click={() => $count++}>Tıklandı: {$count}</Button>\n    </Card>\n  </main>\n}\n`,
    "src/styles.css": `.app { min-block-size: 100vh; display: grid; place-items: center; padding: var(--m-space-6); }\n`,
  }
}

/** A path's language for the editor and the icons (by its extension). */
export const languageOf = (p: string): string => ({ ".ts": "ts", ".tsx": "tsx", ".js": "js", ".jsx": "jsx", ".css": "css", ".json": "json", ".md": "md", ".html": "html", ".svg": "svg" } as Record<string, string>)[extname(p)] ?? "text"
export { join, dirname, basename, extname, normalize, FsError, readText, toZip, memoryFs }
export type { FileSystem }

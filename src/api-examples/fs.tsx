// API examples of march/fs (one file-system interface for browser projects: memory, IndexedDB, OPFS, a folder on
// the disk, zip). Layout and rules: tools/api-examples.js. Each `run` works on a small project in memory, so trying an
// example never touches the visitor's disk or storage; the disk / OPFS ones show what the browser allows here.
import { signal } from "march";
import { Button, toast } from "march/ui";
import {
  memoryFs, idbFs, deleteIdbFs, opfsFs, localFs, pickFolder, canPickFolder, folderPermission, rememberFolder, recallFolder,
  subFs, mountFs, zipFs, toZip, crc32, gitignore, ignoreRules, walk, copy, readText, writeText, readTextOr, exists, saveChecked, etag,
  normalize, join, dirname, basename, extname, isInside, relative, FsError, type FileSystem,
} from "march/fs";
import { examples } from "./types.ts";
import { Out, Log, Row } from "./_kit.tsx";
export { default as SIG } from "./fs.sig.gen.ts";

/** A small project in memory, the same for every example. */
const demo = (): FileSystem => memoryFs({
  "march.project.json": '{ "name": "demo", "entry": "src/main.tsx" }',
  "src/main.tsx": "export default () => <p>Merhaba</p>",
  "src/data/items.ts": "export const ITEMS = [1, 2, 3]",
  "README.md": "# Demo",
  ".gitignore": "dist/\n*.log",
  "dist/out.js": "// built",
})
/** A button that runs `fn` and shows its result lines. */
function Run(props: { label: string; fn: () => Promise<string[] | string> }) {
  const lines = signal<string[]>([])
  return <div class="sc-stack">
    <Button size="sm" onClick={() => void props.fn().then((r) => lines.set(Array.isArray(r) ? r : [r]), (e: unknown) => lines.set([`✖ ${String((e as Error)?.message ?? e)}`]))}>{props.label}</Button>
    <Log lines={lines} label="Sonuç" />
  </div>
}
/** A pure function shown with its result. */
const Pure = (props: { items: [string, unknown][] }) => <Row>{props.items.map(([k, v]) => <Out label={k} value={String(v)} />)}</Row>

export default examples({
  "march/fs": {
    FsError: {
      code: `try { await fs.readFile("/nope") }
catch (e) { if (e instanceof FsError && e.code === "ENOENT") … }   // e.path === "/nope"`,
      run: () => <Run label="Olmayan dosyayı oku" fn={async () => { try { await demo().readFile("/nope"); return "okundu" } catch (e) { return e instanceof FsError ? `${e.code} · ${e.path}` : String(e) } }} />,
    },
    basename: { code: `basename("/src/data/items.ts")   // "items.ts"`, run: () => <Pure items={[["basename", basename("/src/data/items.ts")]]} /> },
    canPickFolder: {
      code: `if (canPickFolder()) open = await pickFolder()   // Chrome, Edge, Opera: true`,
      run: () => <Pure items={[["canPickFolder()", canPickFolder()]]} />,
    },
    copy: {
      code: `await copy(project, "/src", backup, "/src-yedek")   // a folder or a file, between file systems; the count`,
      run: () => <Run label="src'yi başka bir dosya sistemine kopyala" fn={async () => { const b = memoryFs(); const n = await copy(demo(), "/src", b, "/src-yedek"); const out = [`${n} dosya`]; for await (const e of walk(b)) out.push(e.path); return out }} />,
    },
    crc32: { code: `crc32(new TextEncoder().encode("123456789"))   // 0xcbf43926`, run: () => <Pure items={[["crc32", `0x${crc32(new TextEncoder().encode("123456789")).toString(16)}`]]} /> },
    deleteIdbFs: {
      code: `await deleteIdbFs("my-project")   // the IndexedDB file system and every file in it`,
      run: () => <Run label="Geçici bir depo oluştur ve sil" fn={async () => { const name = `api-demo-${Date.now()}`; const fs = idbFs(name); await fs.ready; await writeText(fs, "/a.txt", "x"); fs.close(); await deleteIdbFs(name); return `${name} silindi` }} />,
    },
    dirname: { code: `dirname("/src/data/items.ts")   // "/src/data"`, run: () => <Pure items={[["dirname", dirname("/src/data/items.ts")]]} /> },
    etag: {
      code: `const tag = etag(await fs.stat("/src/main.tsx"))   // changes whenever the file does`,
      run: () => <Run label="Yazmadan önce ve sonra" fn={async () => { const fs = demo(); const a = etag(await fs.stat("/src/main.tsx")); await writeText(fs, "/src/main.tsx", "// yeni"); return [`önce: ${a}`, `sonra: ${etag(await fs.stat("/src/main.tsx"))}`] }} />,
    },
    exists: { code: `await exists(fs, "/README.md")   // true`, run: () => <Run label="README.md var mı?" fn={async () => String(await exists(demo(), "/README.md"))} /> },
    extname: { code: `extname("a.test.tsx")   // ".tsx"; extname(".gitignore") → ""`, run: () => <Pure items={[["a.test.tsx", extname("a.test.tsx")], [".gitignore", extname(".gitignore") || "(boş)"]]} /> },
    folderPermission: {
      code: `const h = await recallFolder("last")
if (h && await folderPermission(h) === "prompt") {
  // your own explanation first, then (from a click) the browser's question:
  await folderPermission(h, "readwrite", true)
}`,
      run: () => <Run label="Hatırlanan klasörün izni" fn={async () => { const h = await recallFolder("api-demo"); return h ? await folderPermission(h) : "hatırlanan klasör yok (önce pickFolder)" }} />,
    },
    gitignore: {
      code: `const ignored = gitignore(await readText(fs, "/.gitignore"))
ignored("/dist/out.js")    // true
ignored("/src/main.tsx")   // false`,
      run: () => { const ig = gitignore("dist/\n*.log\n!keep.log"); return <Pure items={[["/dist/out.js", ig("/dist/out.js")], ["/a.log", ig("/a.log")], ["/keep.log", ig("/keep.log")], ["/src/main.tsx", ig("/src/main.tsx")]]} /> },
    },
    ignoreRules: {
      code: `const root = ignoreRules("*.log"), pkg = ignoreRules("!keep.log", "/pkg")
// the deepest .gitignore first; undefined: "this file says nothing", ask the next one
const ignored = (p: string) => pkg(p) ?? root(p) ?? false
ignored("/pkg/keep.log")    // false (re-included)
ignored("/pkg/other.log")   // true`,
      run: () => { const root = ignoreRules("*.log"), pkg = ignoreRules("!keep.log", "/pkg"); return <Pure items={[["/pkg/keep.log", pkg("/pkg/keep.log") ?? root("/pkg/keep.log")], ["/pkg/other.log", pkg("/pkg/other.log") ?? root("/pkg/other.log")], ["pkg: /a.ts", String(pkg("/a.ts"))]]} /> },
    },
    idbFs: {
      code: `const fs = idbFs("my-project")   // kept in this browser; other tabs see the changes
await fs.ready
await writeText(fs, "/notes.md", "# Notlar")`,
      run: () => <Run label="Bu tarayıcıda sakla ve geri oku" fn={async () => { const fs = idbFs("api-demo"); await fs.ready; const n = Number(await readTextOr(fs, "/count.txt", "0")) + 1; await writeText(fs, "/count.txt", String(n)); fs.close(); return `${n}. kez yazıldı (sayfayı yenile, sayı kalır)` }} />,
    },
    isInside: { code: `isInside("/src/data/items.ts", "/src")   // true`, run: () => <Pure items={[["/src/data/items.ts ⊂ /src", isInside("/src/data/items.ts", "/src")], ["/srcx ⊂ /src", isInside("/srcx", "/src")]]} /> },
    join: { code: `join("/src", "../lib", "a.ts")   // "/lib/a.ts"`, run: () => <Pure items={[["join", join("/src", "../lib", "a.ts")]]} /> },
    localFs: {
      code: `const disk = localFs(await pickFolder())   // a folder on the user's computer
disk.watch!("/", (changes) => …)            // edits made in other programs arrive with external: true`,
      run: () => <Run label="Bilgisayardan klasör seç" fn={async () => { if (!canPickFolder()) return "bu tarayıcı klasör açamıyor"; const h = await pickFolder({ mode: "read" }); await rememberFolder("api-demo", h); const fs = localFs(h); const out: string[] = []; for await (const e of walk(fs, "/", { ignore: gitignore("node_modules/\n.git/") })) { out.push(e.path); if (out.length >= 15) break } return out }} />,
    },
    memoryFs: {
      code: `const fs = memoryFs({ "src/main.tsx": "export default () => <p>Hi</p>" })
await fs.readdir("/src")   // [{ name: "main.tsx", type: "file" }]`,
      run: () => <Run label="Kökü listele" fn={async () => (await demo().readdir("/")).map((e) => `${e.type === "dir" ? "📁" : "📄"} ${e.name}`)} />,
    },
    mountFs: {
      code: `const fs = mountFs({ "/": project, "/vendor/ui": await zipFs(bytes) })
await fs.readdir("/")   // the project's files and "vendor"`,
      run: () => <Run label="İki dosya sistemini birleştir" fn={async () => { const fs = mountFs({ "/": demo(), "/vendor/ui": memoryFs({ "index.js": "export {}" }) }); return [...(await fs.readdir("/")).map((e) => e.name), "—", await readText(fs, "/vendor/ui/index.js")] }} />,
    },
    normalize: { code: `normalize("a//b/../c/")   // "/a/c"`, run: () => <Pure items={[["normalize", normalize("a//b/../c/")]]} /> },
    opfsFs: {
      code: `const fs = await opfsFs("projects/demo")   // the origin's private file system: fast, kept in this browser`,
      run: () => <Run label="OPFS'e yaz ve oku" fn={async () => { const fs = await opfsFs("api-demo"); await writeText(fs, "/hello.txt", `Merhaba ${new Date().toLocaleTimeString("tr")}`); return readText(fs, "/hello.txt") }} />,
    },
    pickFolder: {
      code: `const handle = await pickFolder({ id: "projects", mode: "readwrite" })   // from a click`,
      run: () => <Run label="Klasör seç" fn={async () => { if (!canPickFolder()) return "bu tarayıcı klasör açamıyor"; const h = await pickFolder({ mode: "read" }); return `seçildi: ${h.name}` }} />,
    },
    readText: { code: `await readText(fs, "/README.md")   // "# Demo"`, run: () => <Run label="README.md'yi oku" fn={() => readText(demo(), "/README.md")} /> },
    readTextOr: { code: `await readTextOr(fs, "/.env", "")   // "" when it is missing`, run: () => <Run label=".env'i oku (yok)" fn={async () => `"${await readTextOr(demo(), "/.env", "")}"`} /> },
    recallFolder: {
      code: `const h = await recallFolder("last")   // a folder kept with rememberFolder, or null`,
      run: () => <Run label="Hatırlanan klasör" fn={async () => (await recallFolder("api-demo"))?.name ?? "yok"} />,
    },
    relative: { code: `relative("/src", "/src/data/items.ts")   // "data/items.ts"`, run: () => <Pure items={[["relative", relative("/src", "/src/data/items.ts")]]} /> },
    rememberFolder: {
      code: `await rememberFolder("last", handle)   // next visit: recallFolder("last"), then folderPermission`,
      run: () => <Run label="Unut" fn={async () => { await rememberFolder("api-demo", null); return "unutuldu" }} />,
    },
    saveChecked: {
      code: `const r = await saveChecked(fs, path, myText, tagWhenRead)
if (!r.ok) showConflict(r.theirs)   // someone changed it meanwhile: nothing was overwritten`,
      run: () => <Run label="Arada değişen dosyayı kaydetmeyi dene" fn={async () => { const fs = demo(); const tag = etag(await fs.stat("/README.md")); await writeText(fs, "/README.md", "# Başkası değiştirdi"); const r = await saveChecked(fs, "/README.md", "# Benim metnim", tag); return r.ok ? "yazıldı" : [`çakışma: üzerine yazılmadı`, `diskteki: ${new TextDecoder().decode(r.theirs!)}`] }} />,
    },
    subFs: {
      code: `const src = subFs(project, "/src")   // "/src" is its root
await src.readdir("/")`,
      run: () => <Run label="src'yi kök yap" fn={async () => (await subFs(demo(), "/src").readdir("/")).map((e) => e.name)} />,
    },
    toZip: {
      code: `const bytes = await toZip(fs, "/", { ignore: gitignore(await readText(fs, "/.gitignore")) })`,
      run: () => <Run label="Zip olarak indir" fn={async () => { const fs = demo(); const z = await toZip(fs, "/", { ignore: gitignore("dist/"), folder: "demo" }); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([z as BlobPart], { type: "application/zip" })); a.download = "demo.zip"; a.click(); toast(`demo.zip · ${z.length} bayt`); return `${z.length} bayt` }} />,
    },
    walk: {
      code: `for await (const e of walk(fs, "/", { ignore: gitignore(".git/\\nnode_modules/") })) console.log(e.path)`,
      run: () => <Run label="Ağacı gez" fn={async () => { const fs = demo(), ig = gitignore("dist/"), out: string[] = []; for await (const e of walk(fs, "/", { ignore: ig })) out.push(`${"  ".repeat(e.path.split("/").length - 2)}${basename(e.path)}${e.type === "dir" ? "/" : ""}`); return out }} />,
    },
    writeText: { code: `await writeText(fs, "/src/new/page.tsx", "…")   // the missing folders are made`, run: () => <Run label="Yeni dosya yaz" fn={async () => { const fs = demo(); await writeText(fs, "/src/new/page.tsx", "export {}"); return (await fs.readdir("/src/new")).map((e) => e.name) }} /> },
    zipFs: {
      code: `const fs = await zipFs(await file.arrayBuffer(), { strip: true })   // a dropped zip as a file system`,
      run: () => <Run label="Zip'e paketle ve geri aç" fn={async () => { const z = await toZip(demo(), "/", { folder: "demo" }); const fs = await zipFs(z, { strip: true }); const out: string[] = []; for await (const e of walk(fs)) out.push(e.path); return out }} />,
    },
  },
})

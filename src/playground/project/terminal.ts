// The project's terminal: a small shell over the project's file system (march/fs) — pwd, ls, cd, tree, cat, head,
// touch, mkdir, rm, mv, cp, find, grep, wc, open, echo with > and >>, zip — plus the IDE's own: build, run (the
// preview again), problems, manifest, reset. Paths are relative to the working folder (the prompt shows it); `..`,
// `/` and `~` (the project's root) work as in a shell. git commands come from march/git when its Source Control runs.
import { signal, untrack, t } from "march"
type Signal<T> = ReturnType<typeof signal<T>>
import type { TerminalCommand as Command, TerminalIO } from "march/ui"
type Parsed = { rest: readonly unknown[] }
import { join, dirname, basename, normalize, relative, walk, copy, readText, toZip, gitignore, type FileSystem } from "march/fs"
import type { Project } from "./model.ts"

export interface ShellHost {
  project: () => Project | null;
  open(path: string): void;
  build(): Promise<void>;
  problems(): readonly { file: string; line: number; col: number; message: string; error: boolean }[];
}
const words = (p: Parsed): string[] => p.rest.map(String)

export function projectShell(host: ShellHost): { commands: Record<string, Command>; cwd: Signal<string>; prompt: () => string } {
  const cwd = signal("/")
  const fs = (): FileSystem => { const p = host.project(); if (!p) throw new Error(t`açık proje yok`); return p.fs }
  const at = (p = "."): string => normalize(p === "~" ? "/" : p.startsWith("~/") ? p.slice(1) : p.startsWith("/") ? p : join(untrack(cwd), p))
  const must = async (p: string, io: TerminalIO): Promise<boolean> => { if (await fs().stat(p)) return true; io.error(t`${relative("/", p) || "/"}: böyle bir dosya ya da klasör yok`); return false }
  const ls = async (dir: string, all: boolean) => (await fs().readdir(dir)).filter((e) => all || !e.name.startsWith(".")).sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name, "tr") : a.type === "dir" ? -1 : 1))
  /** echo text > file / >> file */
  const redirect = async (text: string, line: string[], io: TerminalIO): Promise<boolean> => {
    const i = line.findIndex((w) => w === ">" || w === ">>")
    if (i < 0) return false
    const target = line[i + 1]
    if (!target) { io.error(t`hedef dosya yok`); return true }
    const p = at(target), old = line[i] === ">>" ? await readText(fs(), p).catch(() => "") : ""
    await fs().writeFile(p, old + text + "\n")
    return true
  }
  const commands: Record<string, Command> = {
    pwd: { desc: t`Çalışma klasörü`, run: (_p, io) => io.print(untrack(cwd)) },
    cd: { desc: t`Klasöre geç: cd src, cd .., cd ~`, run: async (p, io) => {
      const d = at(words(p)[0] ?? "~"), st = await fs().stat(d)
      if (!st) { io.error(t`${words(p)[0]}: böyle bir klasör yok`); return }
      if (st.type !== "dir") { io.error(t`${words(p)[0]}: bir klasör değil`); return }
      cwd.set(d)
    } },
    ls: { desc: t`Klasördeki dosyalar (-a gizliler de, -l ayrıntılı)`, run: async (p, io) => {
      const w = words(p), flags = w.filter((x) => x.startsWith("-")).join(""), dir = at(w.find((x) => !x.startsWith("-")) ?? ".")
      if (!(await must(dir, io))) return
      const list = await ls(dir, flags.includes("a"))
      if (flags.includes("l")) {
        const rows = await Promise.all(list.map(async (e) => { const st = await fs().stat(join(dir, e.name)); return { [t`ad`]: e.type === "dir" ? `${e.name}/` : e.name, [t`boyut`]: e.type === "dir" ? "" : `${st?.size ?? 0}`, [t`değişti`]: st?.mtimeMs ? new Date(st.mtimeMs).toLocaleString("tr") : "" } }))
        io.table(rows)
      } else io.print(list.map((e) => (e.type === "dir" ? `${e.name}/` : e.name)).join("  ") || t`(boş)`)
    } },
    tree: { desc: t`Klasör ağacı (node_modules ve .git hariç)`, run: async (p, io) => {
      const root = at(words(p)[0] ?? "."), ig = gitignore("node_modules/\n.git/\n")
      const lines: string[] = [relative("/", root) || "."]
      for await (const e of walk(fs(), root, { ignore: ig })) { const depth = relative(root, e.path).split("/").length; lines.push(`${"│  ".repeat(depth - 1)}├─ ${basename(e.path)}${e.type === "dir" ? "/" : ""}`) }
      io.print(lines.join("\n"))
    } },
    cat: { desc: t`Dosyayı yazdır`, run: async (p, io) => { for (const f of words(p)) { const x = at(f); if (await must(x, io)) io.print(await readText(fs(), x)) } } },
    head: { desc: t`İlk satırlar: head -n 20 dosya`, run: async (p, io) => {
      const w = words(p), i = w.indexOf("-n"), n = i >= 0 ? Number(w[i + 1]) || 10 : 10, f = w.filter((x, k) => k !== i && k !== i + 1)[0]
      if (!f) { io.error(t`dosya ver`); return }
      const x = at(f); if (await must(x, io)) io.print((await readText(fs(), x)).split("\n").slice(0, n).join("\n"))
    } },
    wc: { desc: t`Satır, sözcük, bayt sayısı`, run: async (p, io) => { for (const f of words(p)) { const x = at(f); if (!(await must(x, io))) continue; const t = await readText(fs(), x); io.print(`${t.split("\n").length} ${t.split(/\s+/).filter(Boolean).length} ${new TextEncoder().encode(t).length} ${f}`) } } },
    touch: { desc: t`Boş dosya oluştur`, run: async (p) => { for (const f of words(p)) { const x = at(f); if (!(await fs().stat(x))) await fs().writeFile(x, "") } } },
    mkdir: { desc: t`Klasör oluştur (üstleri de)`, run: async (p) => { for (const f of words(p).filter((x) => !x.startsWith("-"))) await fs().mkdir(at(f)) } },
    rm: { desc: t`Sil (-r klasörü içindekilerle)`, run: async (p, io) => {
      const w = words(p), rec = w.some((x) => /^-\w*r/.test(x))
      for (const f of w.filter((x) => !x.startsWith("-"))) {
        const x = at(f)
        if (x === "/") { io.error(t`projenin kökü silinmez`); continue }
        const st = await fs().stat(x)
        if (!st) { io.error(t`${f}: yok`); continue }
        if (st.type === "dir" && !rec) { io.error(t`${f}: bir klasör (rm -r)`); continue }
        await fs().rm(x, { recursive: true })
      }
    } },
    mv: { desc: t`Taşı ya da yeniden adlandır: mv eski yeni`, run: async (p, io) => {
      const [a, b] = words(p); if (!a || !b) { io.error(t`kullanım: mv kaynak hedef`); return }
      const from = at(a); let to = at(b)
      if (!(await must(from, io))) return
      if ((await fs().stat(to))?.type === "dir") to = join(to, basename(from))
      await fs().rename(from, to)
    } },
    cp: { desc: t`Kopyala: cp kaynak hedef (klasörler -r)`, run: async (p, io) => {
      const w = words(p).filter((x) => !x.startsWith("-")), [a, b] = w; if (!a || !b) { io.error(t`kullanım: cp kaynak hedef`); return }
      const from = at(a); let to = at(b)
      if (!(await must(from, io))) return
      if ((await fs().stat(to))?.type === "dir") to = join(to, basename(from))
      io.success(t`${await copy(fs(), from, fs(), to)} dosya kopyalandı`)
    } },
    find: { desc: t`Adı eşleşen dosyalar: find *.tsx`, run: async (p, io) => {
      const pat = words(p)[0] ?? "*", re = new RegExp(`^${pat.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".")}$`, "i")
      const out: string[] = []
      for await (const e of walk(fs(), untrack(cwd), { ignore: gitignore("node_modules/\n.git/\n") })) if (re.test(basename(e.path))) out.push(relative(untrack(cwd), e.path))
      io.print(out.join("\n") || t`(bulunamadı)`)
    } },
    grep: { desc: t`Dosyalarda ara: grep metin [klasör] (-i büyük/küçük harfe bakma)`, run: async (p, io) => {
      const w = words(p), flags = w.filter((x) => x.startsWith("-")).join(""), rest = w.filter((x) => !x.startsWith("-")), q = rest[0]
      if (!q) { io.error(t`aranacak metin ver`); return }
      const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags.includes("i") ? "i" : "")
      let n = 0
      for await (const e of walk(fs(), at(rest[1] ?? "."), { ignore: gitignore("node_modules/\n.git/\n") })) {
        if (e.type !== "file" || !/\.(tsx?|jsx?|css|json|md|html|txt)$/.test(e.path)) continue
        const lines = (await readText(fs(), e.path)).split("\n")
        lines.forEach((l, i) => { if (re.test(l) && n++ < 300) io.print(`${relative("/", e.path)}:${i + 1}: ${l.trim().slice(0, 160)}`) })
      }
      if (!n) io.print(t`(eşleşme yok)`); else if (n > 300) io.warn(t`… ${n - 300} eşleşme daha`)
    } },
    echo: { desc: t`Yazdır; echo metin > dosya ya da >> dosya`, run: async (p, io) => {
      const w = words(p), i = w.findIndex((x) => x === ">" || x === ">>"), text = (i < 0 ? w : w.slice(0, i)).join(" ")
      if (!(await redirect(text, w, io))) io.print(text)
    } },
    open: { desc: t`Dosyayı düzenleyicide aç`, run: async (p, io) => { for (const f of words(p)) { const x = at(f); if (await must(x, io)) host.open(x) } } },
    build: { desc: t`Projeyi derle ve önizlemeyi yenile`, run: async () => { await host.build() } },
    problems: { desc: t`Açık dosyaların hataları ve uyarıları`, run: (_p, io) => {
      const list = host.problems()
      if (!list.length) { io.success(t`Sorun yok`); return }
      for (const x of list) (x.error ? io.error : io.warn)(`${x.file}:${x.line}:${x.col} ${x.message}`)
    } },
    manifest: { desc: t`march.project.json'un özeti`, run: (_p, io) => { const m = host.project()?.manifest(); if (m) io.json(m, 1); else io.warn(t`march.project.json yok`) } },
    zip: { desc: t`Projeyi (ya da bir klasörü) zip olarak indir`, run: async (p, io) => {
      const dir = at(words(p)[0] ?? "/"), data = await toZip(fs(), dir, { ignore: gitignore("node_modules/\n.git/\n") })
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data as BlobPart], { type: "application/zip" })); a.download = `${basename(dir) || host.project()?.manifest()?.name || "project"}.zip`; a.click()
      io.success(t`${(data.length / 1024).toFixed(1)} KB indirildi`)
    } },
    du: { desc: t`Proje boyutu`, run: async (_p, io) => {
      let files = 0, bytes = 0
      for await (const e of walk(fs(), untrack(cwd))) if (e.type === "file") { files++; bytes += (await fs().stat(e.path))?.size ?? 0 }
      io.print(t`${files} dosya · ${(bytes / 1024).toFixed(1)} KB`)
    } },
  }
  return { commands, cwd, prompt: () => `${host.project()?.manifest()?.name ?? "proje"}:${cwd() === "/" ? "~" : "~" + cwd()}$ ` }
}
export { dirname }

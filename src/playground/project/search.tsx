// Search and replace across the project (Ctrl+Shift+F): plain text, match case, whole word or a regular expression;
// files to include / exclude by glob (comma-separated; .gitignore'd files skipped unless asked); results grouped by
// file with every hit's line, the match marked; replace one hit, one file or all (open files take the change as an
// edit you can undo or save; closed files are written). Typing searches after a short pause, a newer query cancels the
// running one, and a huge project stops at 5 000 hits.
import { signal, computed, effect, untrack, batch, onCleanup } from "march"
import { TextInput, IconButton, Button, Toggle, Badge, Spinner, confirm, toast } from "march/ui"
import { Icon, search as searchIcon, chevronDown, chevronRight, x as xIcon, refresh } from "march/icons"
import { gitignore, readText, relative, basename, dirname } from "march/fs"
import { kindOf } from "./file-icons.ts"
import { isBinaryPath, readLf, type Project } from "./model.ts"
import { fromDisk, toDisk } from "./text.ts"

export interface SearchHit { from: number; to: number; line: number; col: number; text: string; start: number }
interface FileHits { path: string; hits: SearchHit[] }
const MAX = 5000

/** A comma-separated glob list ("src/**, *.css") as one test over a relative path. */
const globs = (text: string): ((p: string) => boolean) | null => {
  const list = text.split(",").map((s) => s.trim()).filter(Boolean)
  if (!list.length) return null
  // a bare name or folder matches anywhere (as VS Code's include box)
  const ig = gitignore(list.map((g) => (g.includes("/") || g.includes("*") ? g : `**/${g}`)).join("\n"))
  return (p) => ig("/" + p, false)
}

export function SearchPanel(props: { project: () => Project | null; open: (path: string, range: { from: number; to: number }) => void; scope: () => string; setScope: (dir: string) => void; focusToken: () => number }) {
  const query = signal(""), replace = signal(""), showReplace = signal(false)
  const caseSense = signal(false), word = signal(false), regex = signal(false), useIgnore = signal(true)
  const include = signal(""), exclude = signal(""), showGlobs = signal(false)
  const results = signal<FileHits[]>([]), running = signal(false), error = signal(""), capped = signal(false)
  const closed = signal(new Set<string>())
  let runId = 0, input: HTMLElement | undefined

  const pattern = computed((): RegExp | null => {
    const q = query()
    if (!q) return null
    try {
      const src = regex() ? q : q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      error.set("")
      return new RegExp(word() ? `\\b(?:${src})\\b` : src, caseSense() ? "gu" : "giu")
    } catch (e) { error.set(String((e as Error).message)); return null }
  })
  // every text as the editor holds it (LF: text.ts), so a hit's offsets are the editor's
  const textOf = async (p: Project, path: string): Promise<string> => { const b = p.buffers.get(path); return b ? untrack(b.text) : readLf(p.fs, path) }
  const run = async (): Promise<void> => {
    const id = ++runId, p = props.project(), re = pattern()
    if (!p || !re) { batch(() => { results.set([]); running.set(false); capped.set(false) }); return }
    running.set(true)
    const inc = globs(include()), exc = globs(exclude()), ig = p.ignored(), scope = props.scope()
    const out: FileHits[] = []
    let total = 0
    for (const e of untrack(p.paths)) {
      if (id !== runId) return
      if (e.dir || isBinaryPath(e.path)) continue
      if (scope !== "/" && !e.path.startsWith(scope + "/")) continue
      const rel = relative("/", e.path)
      if (inc && !inc(rel)) continue
      if (exc && exc(rel)) continue
      if (useIgnore() && ig(e.path, false)) continue
      const text = await textOf(p, e.path).catch(() => "")
      if (text.length > 2_000_000) continue
      const hits: SearchHit[] = []
      re.lastIndex = 0
      let m: RegExpExecArray | null
      while ((m = re.exec(text))) {
        if (!m[0].length) { re.lastIndex++; continue }
        const start = text.lastIndexOf("\n", m.index - 1) + 1, end = text.indexOf("\n", m.index)
        const line = text.slice(0, m.index).split("\n").length
        hits.push({ from: m.index, to: m.index + m[0].length, line, col: m.index - start + 1, text: text.slice(start, end < 0 ? undefined : end), start })
        if (++total >= MAX) break
      }
      if (hits.length) out.push({ path: e.path, hits })
      if (total >= MAX) break
      // a long search shows what it has so far
      if (out.length % 25 === 0) results.set([...out])
    }
    if (id !== runId) return
    batch(() => { results.set(out); running.set(false); capped.set(total >= MAX) })
  }
  let timer: ReturnType<typeof setTimeout> | undefined
  effect(() => {
    pattern(); include(); exclude(); useIgnore(); props.scope()
    const p = props.project(); p?.version()
    clearTimeout(timer); timer = setTimeout(() => void run(), 220)
  })
  onCleanup(() => clearTimeout(timer))
  // Ctrl+Shift+F again: the search box takes the focus (with the selection's text when there is one)
  effect(() => { if (props.focusToken()) queueMicrotask(() => input?.querySelector("input")?.focus()) })

  const replacement = (m: string): string => {
    const re = untrack(pattern)
    if (!re || !untrack(regex)) return untrack(replace)
    return m.replace(new RegExp(re.source, re.flags.replace("g", "")), untrack(replace))
  }
  /** Replaces hits of a file (all of them, or one): an open file's text changes (an undoable edit), a closed file is written. */
  const replaceIn = async (f: FileHits, only?: SearchHit): Promise<number> => {
    const p = untrack(props.project); if (!p) return 0
    const text = await textOf(p, f.path)
    let out = "", at = 0, n = 0
    for (const h of f.hits) {
      if (only && h !== only) continue
      if (text.slice(h.from, h.to) === "") continue
      out += text.slice(at, h.from) + replacement(text.slice(h.from, h.to)); at = h.to; n++
    }
    out += text.slice(at)
    const b = p.buffers.get(f.path)
    // a closed file is written in its own line ending
    if (b) b.text.set(out); else await p.fs.writeFile(f.path, toDisk(out, fromDisk(await readText(p.fs, f.path)).eol))
    return n
  }
  const replaceAll = async (): Promise<void> => {
    const list = untrack(results), count = list.reduce((s, f) => s + f.hits.length, 0)
    if (!count) return
    if (!(await confirm({ title: `${list.length} dosyada ${count} eşleşme değişsin mi?`, message: `"${untrack(query)}" → "${untrack(replace)}". Açık dosyalar kaydedilmemiş değişiklik olarak kalır.`, ok: "Hepsini değiştir" }))) return
    let n = 0
    for (const f of list) n += await replaceIn(f)
    toast(`${n} eşleşme değiştirildi`)
    void run()
  }
  const count = computed(() => results().reduce((s, f) => s + f.hits.length, 0))
  const mark = (h: SearchHit): unknown => {
    const a = h.from - h.start, b = h.to - h.start, lead = Math.max(0, a - 40)
    const show = showReplace() && replace() !== ""
    return <span class="pj-se-line">
      {lead ? "…" : ""}{h.text.slice(lead, a).replace(/^\s+/, "")}
      <mark class={show ? "pj-se-del" : "pj-se-hit"}>{h.text.slice(a, b)}</mark>
      {show ? <mark class="pj-se-ins">{replacement(h.text.slice(a, b))}</mark> : null}
      {h.text.slice(b, b + 120)}
    </span>
  }
  const toggle = (label: string, s: typeof caseSense, text: string) => <button type="button" class="pj-se-opt" aria-pressed={() => String(s())} title={label} aria-label={label} on:click={() => s.set(!s.peek())}>{text}</button>
  return <div class="pj-search">
    <div class="pj-se-row">
      <IconButton icon={() => (showReplace() ? chevronDown : chevronRight)} size="sm" variant="ghost" label="Değiştir'i göster" pressed={showReplace} onClick={() => showReplace.set(!showReplace.peek())} />
      <div class="pj-se-boxes">
        <div class="pj-se-field" ref={(el: HTMLElement) => { input = el }}>
          {() => <TextInput value={query} placeholder="Ara" aria-label="Projede ara" invalid={!!error()} />}
          <span class="pj-se-opts">{toggle("Büyük/küçük harf", caseSense, "Aa")}{toggle("Tam sözcük", word, "ab")}{toggle("Düzenli ifade", regex, ".*")}</span>
        </div>
        {() => (showReplace() ? <div class="pj-se-field">
          <TextInput value={replace} placeholder="Değiştir" aria-label="Yerine yaz" onKeyDown={(e: KeyboardEvent) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void replaceAll() } }} />
          <Button size="sm" variant="ghost" disabled={() => !count()} onClick={() => void replaceAll()}>Hepsi</Button>
        </div> : null)}
      </div>
    </div>
    {() => (error() ? <p class="pj-se-err" role="alert">{error()}</p> : null)}
    <div class="pj-se-row pj-se-meta">
      <button type="button" class="pj-link" on:click={() => showGlobs.set(!showGlobs.peek())}>{() => (showGlobs() ? "Dosya süzgecini gizle" : "Dosya süzgeci…")}</button>
      {() => (props.scope() !== "/" ? <span class="pj-se-scope"><Badge tone="info">{relative("/", props.scope())}</Badge><IconButton icon={xIcon} size="sm" variant="ghost" label="Bütün projede ara" onClick={() => props.setScope("/")} /></span> : null)}
      <span class="pj-fill" />
      <IconButton icon={refresh} size="sm" variant="ghost" label="Yeniden ara" onClick={() => void run()} />
    </div>
    {() => (showGlobs() ? <div class="pj-se-globs">
      <TextInput value={include} placeholder="Dahil et: src/**, *.tsx" aria-label="Dahil edilecek dosyalar" />
      <TextInput value={exclude} placeholder="Hariç tut: **/*.test.tsx" aria-label="Hariç tutulacak dosyalar" />
      <Toggle value={useIgnore} label=".gitignore'dakileri atla" />
    </div> : null)}
    <div class="pj-se-sum" role="status" aria-live="polite">
      {() => (running() ? <Spinner size="sm" label="Aranıyor" /> : null)}
      {() => (!query() ? "Projenin bütün dosyalarında ara" : `${results().length} dosyada ${count()} sonuç${capped() ? ` (ilk ${MAX})` : ""}`)}
    </div>
    <div class="pj-se-list" role="tree" aria-label="Arama sonuçları">
      {() => results().map((f) => {
        const k = kindOf(f.path), isClosed = () => closed().has(f.path)
        return <div class="pj-se-file" role="treeitem" aria-expanded={() => String(!isClosed())}>
          <div class="pj-se-fhead">
            <button type="button" class="pj-se-ftoggle" on:click={() => { const s = new Set(closed.peek()); if (s.has(f.path)) s.delete(f.path); else s.add(f.path); closed.set(s) }}>
              <Icon of={isClosed() ? chevronRight : chevronDown} size="sm" />
              <span class={`pj-ex-icon pj-tone-${k.tone}`}><Icon of={k.icon as never} size="sm" /></span>
              <b>{basename(f.path)}</b><span class="m-muted">{relative("/", dirname(f.path))}</span>
            </button>
            <Badge>{f.hits.length}</Badge>
            {() => (showReplace() ? <IconButton icon={searchIcon} size="sm" variant="ghost" label={`${basename(f.path)} içinde değiştir`} onClick={() => void replaceIn(f).then(() => run())} /> : null)}
          </div>
          {() => (isClosed() ? null : <ul class="pj-se-hits" role="group">{f.hits.slice(0, 200).map((h) => <li role="treeitem">
            <button type="button" class="pj-se-hitrow" title={`${relative("/", f.path)}:${h.line}:${h.col}`} on:click={() => props.open(f.path, { from: h.from, to: h.to })}>
              <span class="pj-se-ln">{h.line}</span>{mark(h)}
            </button>
            {() => (showReplace() ? <IconButton icon={xIcon} size="sm" variant="ghost" class="pj-se-one" label="Bu eşleşmeyi değiştir" onClick={() => void replaceIn(f, h).then(() => run())} /> : null)}
          </li>)}</ul>)}
        </div>
      })}
    </div>
  </div>
}

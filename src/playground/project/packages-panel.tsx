// The "Paketler" panel of a March Project: its third-party packages (march.project.json › dependencies). Add one by
// name (the latest version) or name@version / name@range (the exact version it means today is written), update one to
// the latest, remove one; each row shows what it puts in the last build. The packages' types go to the TS service as
// /node_modules/<name>/… files; a package without types is declared `any` (march-packages.d.ts), so its import is
// no problem. How the code gets into the app: project/packages.ts.
import { signal, computed, effect, untrack, createRoot, t } from "march"
import { IconButton, Button, Alert, Spinner, toast } from "march/ui"
import { TextInput } from "march/forms"
import { x as xIcon, refresh, plus } from "march/icons"
import type { TypeScriptService, AppFile } from "march/app-ui"
import type { Project } from "./model.ts"
import { lib } from "./late-lib.ts"
import { validName, resolveVersion, typesOf, sizesOf } from "./packages.ts"

const MANIFEST = "/march.project.json"
const kb = (n: number): string => (n >= 1024 ? `${(n / 1024).toFixed(1)} KB` : `${n} B`)

export interface PackagesOptions {
  project: () => Project | null
  /** The last build's inputs (bytes per input: the packages' sizes). */
  inputs: () => Readonly<Record<string, number>> | undefined
  /** The TS service, once it runs. */
  ts: () => TypeScriptService | null
  /** After a change of the list: build again. */
  changed: () => void
}

export function createPackages(o: PackagesOptions) {
  const deps = computed((): Readonly<Record<string, string>> => o.project()?.manifest()?.dependencies ?? {})
  const sizes = computed(() => sizesOf(o.inputs()))
  const busy = signal<string | null>(null)
  const error = signal("")

  /** Writes the list into march.project.json (sorted; none: the key goes). An unsaved edit of the file goes first. */
  async function write(next: Record<string, string>): Promise<boolean> {
    const p = untrack(o.project)
    if (!p) return false
    const b = p.buffers.get(MANIFEST)
    if (b && untrack(b.text) !== untrack(b.saved)) { error.set(t`march.project.json kaydedilmemiş: önce kaydedin ya da değişikliği geri alın.`); return false }
    let m: Record<string, unknown>
    try { m = JSON.parse((await lib.readLf(p.fs, MANIFEST).catch(() => "")) || "{}") as Record<string, unknown> } catch { error.set(t`march.project.json okunamadı (geçersiz JSON).`); return false }
    const names = Object.keys(next).sort()
    if (names.length) m.dependencies = Object.fromEntries(names.map((n) => [n, next[n]!])); else delete m.dependencies
    const text = JSON.stringify(m, null, 2) + "\n"
    await p.fs.writeFile(MANIFEST, text)
    // the manifest signal at once (the watcher reads it again too); an open, clean editor of it shows the new text
    p.manifest.set({ ...(untrack(p.manifest) ?? { name: "" }), ...(m as object) } as never)
    if (b) { b.saved.set(text); b.text.set(text) }
    o.changed()
    return true
  }
  /** "name", "name@1.2.3", "name@^1", "@scope/name@latest": its exact version goes into the list. Returns an error or "". */
  async function add(spec: string): Promise<string> {
    const s = spec.trim()
    const at = s.lastIndexOf("@"), name = at > 0 ? s.slice(0, at) : s, range = at > 0 ? s.slice(at + 1) : "latest"
    error.set("")
    if (!validName(name)) { error.set(t`Geçersiz paket adı: ${name || t`(boş)`}`); return error.peek() }
    busy.set(name)
    try {
      const v = await resolveVersion(name, range || "latest")
      if (await write({ ...untrack(deps), [name]: v })) toast(t`${name}@${v} eklendi`, { kind: "success" })
    } catch (e) { error.set(String((e as Error)?.message ?? e)) }
    finally { busy.set(null) }
    return error.peek()
  }
  async function remove(name: string): Promise<void> {
    const next = { ...untrack(deps) }
    delete next[name]
    await write(next)
  }
  async function update(name: string): Promise<void> {
    busy.set(name); error.set("")
    try {
      const v = await resolveVersion(name, "latest")
      if (v === untrack(deps)[name]) toast(t`${name} güncel (${v})`, { kind: "info" })
      else if (await write({ ...untrack(deps), [name]: v })) toast(`${name} → ${v}`, { kind: "success" })
    } catch (e) { error.set(String((e as Error)?.message ?? e)) }
    finally { busy.set(null) }
  }

  // ----------------------------------------------------------------------------------------------- types
  const typed = new Map<string, () => void>() // "name@version" → stop following its files
  let anyFile: (() => void) | null = null
  const follow = (svc: TypeScriptService, path: string, text: string): (() => void) => createRoot((dispose) => {
    const h = svc.track({ path, text: () => text, set: () => undefined } as AppFile)
    return () => { h.stop(); dispose() }
  })
  let syncing: Promise<void> = Promise.resolve()
  const sync = (svc: TypeScriptService, d: Readonly<Record<string, string>>): Promise<void> => (syncing = syncing.then(async () => {
    const want = new Set(Object.entries(d).map(([n, v]) => `${n}@${v}`))
    for (const [k, stop] of typed) if (!want.has(k)) { stop(); typed.delete(k) }
    const untyped: string[] = []
    for (const k of want) {
      const at = k.lastIndexOf("@"), name = k.slice(0, at), version = k.slice(at + 1)
      if (typed.has(k)) { if (typed.get(k) === NONE) untyped.push(name); continue }
      const files = await typesOf(name, version).catch(() => ({}))
      if (!Object.keys(files).length) { typed.set(k, NONE); untyped.push(name); continue }
      const stops = Object.entries(files).map(([path, text]) => follow(svc, path, text))
      typed.set(k, () => stops.forEach((s) => s()))
    }
    // the packages without types: any (their subpaths too)
    anyFile?.(); anyFile = null
    if (untyped.length) anyFile = follow(svc, "/march-packages.d.ts", untyped.map((n) => `declare module "${n}";\ndeclare module "${n}/*";`).join("\n") + "\n")
  }).catch(() => undefined))
  const NONE = (): void => undefined
  effect(() => { const svc = o.ts(), d = deps(); if (svc) untrack(() => void sync(svc, d)) })

  let typedSpec = ""
  const Panel = (): unknown => <div class="sc-pkgs">
    <div class="sc-pkgs-add">
      <TextInput aria-label="Eklenecek paket" placeholder="paket, paket@sürüm (nanoid, date-fns@3)" onChange={(v: string) => { typedSpec = v }}
        onKeyDown={(e: KeyboardEvent) => { if (e.key === "Enter" && typedSpec.trim()) void add(typedSpec) }} />
      <Button size="sm" variant="primary" icon={plus} disabled={() => !!busy()} on:click={() => { if (typedSpec.trim()) void add(typedSpec) }}>Ekle</Button>
    </div>
    {() => (error() ? <Alert tone="danger" class="sc-pkgs-error" dismissable onDismiss={() => error.set("")} dismissLabel={t`Hatayı kapat`}>{error()}</Alert> : null)}
    {() => (busy() ? <p class="sc-pkgs-busy" role="status"><Spinner size="sm" /> {busy()}…</p> : null)}
    {() => {
      const list = Object.entries(deps())
      if (!list.length) return <p class="sc-pkgs-empty">Paket yok. npm'deki bir paketi adıyla ekleyin: ESM kodu jsDelivr'dan indirilir ve uygulamanın paketine girer; türleri editöre gelir.</p>
      return <ul class="sc-pkgs-list" aria-label="Paketler">
        {list.map(([name, v]) => <li class="sc-pkgs-row">
          <span class="sc-pkgs-name">{name}</span>
          <span class="sc-pkgs-ver">{v}</span>
          <span class="sc-pkgs-size" title="Son derlemede uygulamaya eklediği (küçültmeden önce)">{() => { const n = sizes().get(name); return n == null ? "—" : kb(n) }}</span>
          <IconButton size="xs" icon={refresh} label={t`${name} paketini güncelle`} disabled={() => !!busy()} on:click={() => void update(name)} />
          <IconButton size="xs" icon={xIcon} label={t`${name} paketini kaldır`} on:click={() => void remove(name)} />
        </li>)}
      </ul>
    }}
  </div>

  return { deps, sizes, add, remove, update, Panel, typesReady: () => syncing }
}

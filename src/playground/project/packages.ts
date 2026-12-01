// A March Project's third-party packages (march.project.json › dependencies: name → exact version). Their code is
// ESM from jsDelivr (/npm/<name>@<version>/+esm, every import of it rewritten to the same form), fetched with the
// page's connect-src and put INTO the bundle by esbuild: nothing is loaded as a script from another origin, so the
// CSP stays as it is. Versions are exact, so a fetched file never changes: it is kept in the Cache API
// ("march-packages") and the next build, or the next visit, reads it from there. Types: the package's own .d.ts
// files (package.json › types / typings / exports["."].types), else @types/<name>'s, else the package is `any`.
import { t } from "march"


export const CDN = "https://cdn.jsdelivr.net"
const CACHE = "march-packages-v1"

/** A bare import's package and the rest of the path: "lodash-es/debounce" → lodash-es, "/debounce". */
export function packageOf(spec: string): { name: string; rest: string } {
  const parts = spec.split("/"), n = spec.startsWith("@") ? 2 : 1
  return { name: parts.slice(0, n).join("/"), rest: parts.length > n ? "/" + parts.slice(n).join("/") : "" }
}
/** A bare import (not relative, not absolute, not a URL, not march). */
export const isBare = (spec: string): boolean => /^[@\w]/.test(spec) && !/^[a-z][\w+.-]*:/i.test(spec) && !/^(hadi-)?march(\/|$)/.test(spec)
/** A package name npm accepts. */
export const validName = (name: string): boolean => /^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/.test(name) && name.length <= 214
/** The ESM URL of a package (or one of its files). */
export const esmUrl = (name: string, version: string, rest = ""): string => `${CDN}/npm/${name}@${version}${rest}/+esm`

const memory = new Map<string, Promise<string>>()
/** A file of the CDN as text: from memory, the Cache API, else the network (then kept: the URL holds an exact version). */
export function fetchText(url: string): Promise<string> {
  let p = memory.get(url)
  if (!p) {
    p = (async () => {
      const cache = typeof caches !== "undefined" ? await caches.open(CACHE).catch(() => null) : null
      const hit = await cache?.match(url).catch(() => undefined)
      if (hit) return hit.text()
      const r = await fetch(url)
      if (!r.ok) throw new Error(`${url}: ${r.status}`)
      const text = await r.text()
      void cache?.put(url, new Response(text, { headers: { "content-type": r.headers.get("content-type") ?? "text/plain" } })).catch(() => undefined)
      return text
    })()
    p.catch(() => memory.delete(url))
    memory.set(url, p)
  }
  return p
}

interface PackageJson { name?: string; version?: string; types?: string; typings?: string; exports?: unknown; description?: string }
/** The package.json of `name` at `spec` (an exact version, a range or a tag): asked fresh for a tag or a range. */
export async function packageJson(name: string, spec = "latest"): Promise<PackageJson> {
  const url = `${CDN}/npm/${name}@${spec}/package.json`
  if (/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(spec)) return JSON.parse(await fetchText(url)) as PackageJson
  const r = await fetch(url)
  if (!r.ok) throw new Error(r.status === 404 ? `npm'de yok: ${name}@${spec}` : `${name}@${spec}: ${r.status}`)
  return (await r.json()) as PackageJson
}
/** The exact version `spec` means today ("latest", "^1.2", "1.2.3"). */
export const resolveVersion = async (name: string, spec = "latest"): Promise<string> => {
  const v = (await packageJson(name, spec)).version
  if (!v) throw new Error(t`${name}@${spec}: sürüm yok`)
  return v
}

interface PluginBuild {
  onResolve: (o: { filter: RegExp; namespace?: string }, f: (a: { path: string; importer?: string; namespace?: string }) => object | undefined) => void
  onLoad: (o: { filter: RegExp; namespace?: string }, f: (a: { path: string }) => Promise<object> | object) => void
}
/** The esbuild plugin that puts the packages into the bundle (registered before the project's own files' resolver). */
export function packagesPlugin(deps: Readonly<Record<string, string>>, isFile: (path: string) => boolean = () => false) {
  return {
    name: "march-packages",
    setup(b: PluginBuild) {
      // inside a package: its imports are the CDN's paths (/npm/x@1/+esm) or URLs
      b.onResolve({ filter: /.*/, namespace: "pkg" }, (a) => ({ path: new URL(a.path, a.importer ?? CDN).href, namespace: "pkg" }))
      // a bare import of the project's files: a dependency, else an error saying how to add it
      b.onResolve({ filter: /^[@\w]/ }, (a) => {
        // a flat workspace's own file named without "./" (Lab.tsx) stays the files' resolver's
        if (!isBare(a.path) || isFile(a.path)) return undefined
        const { name, rest } = packageOf(a.path), v = deps[name]
        if (!v) return { errors: [{ text: t`Paket yok: "${name}". Paketler panelinden ekleyin (march.project.json › dependencies).` }] }
        return { path: esmUrl(name, v, rest), namespace: "pkg" }
      })
      b.onLoad({ filter: /.*/, namespace: "pkg" }, async (a) => {
        try { return { contents: await fetchText(a.path), loader: "js" } }
        catch (e) { return { errors: [{ text: t`Paket indirilemedi: ${String((e as Error)?.message ?? e)}` }] } }
      })
    },
  }
}
/** The bytes each package puts in a bundle (esbuild's metafile inputs: "pkg:https://cdn…/npm/name@v/…"). */
export function sizesOf(inputs: Readonly<Record<string, number>> | undefined): Map<string, number> {
  const out = new Map<string, number>()
  for (const [k, v] of Object.entries(inputs ?? {})) {
    const m = /^pkg:https:\/\/cdn\.jsdelivr\.net\/npm\/((?:@[^/]+\/)?[^@/]+)@/.exec(k)
    if (m) out.set(m[1]!, (out.get(m[1]!) ?? 0) + v)
  }
  return out
}

// ------------------------------------------------------------------------------------------------- types
const typesEntry = (p: PackageJson): string | null => {
  const ex = p.exports as Record<string, unknown> | string | undefined
  const dot = ex && typeof ex === "object" ? (ex["."] ?? null) : null
  const fromExports = dot && typeof dot === "object" ? ((dot as Record<string, unknown>).types ?? ((dot as Record<string, Record<string, unknown>>).import)?.types) : null
  const t = p.types ?? p.typings ?? (typeof fromExports === "string" ? fromExports : null)
  return t ? t.replace(/^\.\//, "") : null
}
const IMPORTS = /(?:from\s*|import\s*\(\s*|import\s+)["'](\.{1,2}\/[^"']+)["']|\/\/\/\s*<reference\s+path=["']([^"']+)["']/g
/** The .d.ts files of a package for the TS service, at /node_modules/<name>/… (with its package.json), following the
 *  relative imports of its types entry (at most `max` files). Empty when it has none and @types has none either. */
export async function typesOf(name: string, version: string, max = 60): Promise<Record<string, string>> {
  const out: Record<string, string> = {}
  const grab = async (pkg: string, ver: string, dir: string): Promise<boolean> => {
    const pj = await packageJson(pkg, ver).catch(() => null)
    const entry = pj && typesEntry(pj)
    if (!pj || !entry) return false
    out[`${dir}/package.json`] = JSON.stringify({ name: pkg, version: pj.version, types: entry })
    const queue = [entry], seen = new Set<string>()
    while (queue.length && seen.size < max) {
      const file = queue.shift()!
      if (seen.has(file)) continue
      seen.add(file)
      const text = await fetchText(`${CDN}/npm/${pkg}@${pj.version}/${file}`).catch(() => null)
      if (text == null) continue
      out[`${dir}/${file}`] = text
      const base = file.split("/").slice(0, -1)
      for (const m of text.matchAll(IMPORTS)) {
        const rel = m[1] ?? m[2]!, parts = [...base]
        for (const s of rel.split("/")) { if (s === "..") parts.pop(); else if (s && s !== ".") parts.push(s) }
        let next = parts.join("/")
        if (!/\.d\.[cm]?ts$/.test(next)) next = next.replace(/\.[cm]?js$/, "") + ".d.ts"
        queue.push(next)
      }
    }
    return true
  }
  if (await grab(name, version, `/node_modules/${name}`)) return out
  const at = name.startsWith("@") ? name.slice(1).replace("/", "__") : name
  if (await grab(`@types/${at}`, "latest", `/node_modules/@types/${at}`)) return out
  return {}
}

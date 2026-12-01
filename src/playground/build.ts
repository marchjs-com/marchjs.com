// The playground's build: every change (a file, a property) is built in the page, no server. esbuild-wasm
// (playground/esbuild.js + esbuild.wasm, on the page's thread: the page's CSP has 'wasm-unsafe-eval') bundles the
// preview entry (PreviewControl.tsx, written from the Properties panel) with the component's files from memory; each
// file goes through the March compiler first (bundled for the browser at build time, playground/march-compiler.js),
// which also lists the texts people read. march stays outside the bundle (the page has it). Each step is reported
// with a timestamp; the texts of the last build make the locale file (lang.json). A successful build is kept: the same
// files are not built twice (a tab shown again).
import { signal, t } from "march";
import { appUrl } from "march/base";

type Tone = "success" | "warn" | "error" | "info" | "muted";
/** Where the build reports (the Console panel: a read-only Terminal). */
export type BuildLog = (text: string, tone?: Tone) => void;
interface MarchCompile { (source: string, opts: { filename: string; sourceMarks?: boolean; i18n?: boolean }): { code: string; keys: string[]; texts: string[]; warnings: string[] } }
interface Message { text: string; location?: { file: string; line: number; column: number } | null }
interface Esbuild {
  initialize(o: { wasmURL: string; worker: boolean }): Promise<void>;
  build(o: Record<string, unknown>): Promise<{ outputFiles?: { path: string; text: string }[]; warnings: Message[]; metafile?: { outputs: Record<string, { inputs: Record<string, { bytesInOutput: number }> }> } }>;
  transform(code: string, o: Record<string, unknown>): Promise<{ code: string }>;
}
/** What one build gives: the bundled module of the entry, the texts to translate, each file the March compiler wrote
 * (TypeScript still: `js` makes it a module) and when it was built. */
/** A build: the bundle, its source map (an error's stack mapped back to the files), the texts and modules it found. */
export interface BuildResult { ok: boolean; code: string; map?: string; texts: string[]; modules: Record<string, string>; at: number;
  /** The bytes each file puts in the bundle (esbuild's metafile; before minifying). */
  inputs?: Record<string, number> }

/** An import's file in the build's files: "./x.ts" from "src/a.tsx" is "src/x.ts", "../y" goes up; "/z" is the root. */
export function inFiles(spec: string, importer: string): string {
  if (!/^\.{1,2}\/|^\//.test(spec)) return spec;
  const parts = spec.startsWith("/") ? [] : importer.split("/").slice(0, -1);
  for (const p of spec.split("/")) { if (!p || p === ".") continue; if (p === "..") parts.pop(); else parts.push(p); }
  return parts.join("/");
}
/** A free moment of the page (at the latest after 600 ms). */
const free = (): Promise<void> => new Promise((r) => {
  const g = globalThis as typeof globalThis & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
  if (g.requestIdleCallback) g.requestIdleCallback(() => r(), { timeout: 600 }); else setTimeout(r, 50);
});
const stamp = (): string => new Date().toLocaleTimeString("tr-TR", { hour12: false });
const ms = (t0: number): string => `${Math.round(performance.now() - t0)} ms`;
const where = (m: Message): string => (m.location ? `${m.location.file}:${m.location.line}:${m.location.column + 1} ` : "");

// the tools, once per page for every builder: esbuild starts once per page (a second initialize throws), and a page may
// hold several builders (a component page's MarchIDE, the examples of /start, both after a client-side navigation)
let tools: Promise<{ compile: MarchCompile; esbuild: Esbuild }> | null = null;
const loadTools = (say: (text: string, tone?: Tone) => void) => (tools ??= (async () => {
  const t0 = performance.now();
  say(t`esbuild-wasm ve March derleyicisi yükleniyor…`, "muted");
  // step by step, each in a free moment of the page: the tools are big and run on the page's thread
  // (esbuild's worker would need a blob: worker the page's Trusted Types do not allow)
  await free()
  const m = await import(/* @vite-ignore */ appUrl("playground/march-compiler.js")) as { compile: MarchCompile };
  await free()
  const e = await import(/* @vite-ignore */ appUrl("playground/esbuild.js")) as Esbuild;
  await free()
  await e.initialize({ wasmURL: appUrl("playground/esbuild.wasm"), worker: false });
  say(t`Derleme araçları hazır (${ms(t0)})`, "muted");
  return { compile: m.compile, esbuild: e };
})());

export function createBuilder(log: BuildLog) {
  const say = (text: string, tone?: Tone): void => log(`[${stamp()}] ${text}`, tone);
  const load = () => loadTools(say);
  /** The texts of the last build (lang.json). */
  const texts = signal<readonly string[]>([]);
  // the latest request of each entry wins (a newer build of the same entry makes a waiting one return null); the
  // preview's entry and a test file are separate: a test run never cancels the preview's build, nor the other way
  const runs = new Map<string, number>();
  const bump = (entry: string): number => { const n = (runs.get(entry) ?? 0) + 1; runs.set(entry, n); return n; };
  // every build kept by what went in (the entry and the files' texts): a tab shown again with the same code is not
  // built again, its last result comes back at once
  const memo = new Map<string, BuildResult>();
  const keyOf = (files: Record<string, string>, entry: string, release = false, packages: Readonly<Record<string, string>> = {}): string => JSON.stringify([entry, release, Object.entries(files).sort(([a], [b]) => a.localeCompare(b)), Object.entries(packages).sort(([a], [b]) => a.localeCompare(b))]);
  /** The kept result of these files, if they were built before (its texts become lang.json's). */
  function cached(files: Record<string, string>, entry: string, release = false): BuildResult | null {
    const r = memo.get(keyOf(files, entry, release));
    if (!r) return null;
    bump(entry); // a build of this entry still on its way is no longer wanted
    texts.set(r.texts);
    return r;
  }

  /** Bundle `entry` (a path in `files`) with the files it imports. */
  /**
   * `i18n: false`: what is shown is not passed through _tr (an exported page whose March may not have it yet).
   * `release: true`: nothing of the files' names or places in it (no data-m-src, no signal names, no source map, no
   * comments), minified; the default (debug) keeps them for the tools (Alt+click, the inspector, error places).
   */
  async function build(files: Record<string, string>, entry: string, opts: { i18n?: boolean; release?: boolean; packages?: Readonly<Record<string, string>> } = {}): Promise<BuildResult | null> {
    const i18n = opts.i18n !== false, release = !!opts.release, key = keyOf(files, entry, release, opts.packages);
    const sources = files; // (the try block below names its output `files`)
    // a project's npm packages (march.project.json › dependencies): their plugin comes with the project IDE's late
    // panels, loaded only for a project that has packages (an example page never downloads it)
    const deps = opts.packages ?? {};
    const pkg = Object.keys(deps).length ? (await import("./project/late-panels.tsx")).packagesPlugin(deps, (path: string) => path in sources) : null;
    const n = bump(entry), stale = (): boolean => runs.get(entry) !== n;
    let tl: { compile: MarchCompile; esbuild: Esbuild };
    try { tl = await load(); } catch (err) { tools = null; say(t`Derleme araçları yüklenemedi: ${String((err as Error)?.message ?? err)}`, "error"); return null; }
    if (stale()) return null; // a newer change is on its way
    const t0 = performance.now();
    say(t`Derleniyor: ${entry}`, "info");
    const found = new Set<string>(), modules: Record<string, string> = {};
    const compile = tl.compile;
    const memory = {
      name: "playground-files",
      setup(b: { onResolve: (o: object, f: (a: { path: string; importer?: string }) => object) => void; onLoad: (o: object, f: (a: { path: string }) => object) => void }) {
        // march is the page's: left outside the bundle
        b.onResolve({ filter: /^(hadi-)?march(\/|$)/ }, (a) => ({ path: a.path.replace(/^hadi-/, ""), external: true }));
        // a relative import is resolved from the importing file's folder (a project's src/data/x.ts); a flat workspace's
        // files ("./Lab.tsx" from "Lab.test.tsx") resolve the same way, their folder being the root
        b.onResolve({ filter: /.*/ }, (a: { path: string; importer?: string }) => ({ path: inFiles(a.path, a.importer ?? ""), namespace: "files" }));
        b.onLoad({ filter: /.*/, namespace: "files" }, (a) => {
          const source = files[a.path];
          if (source === undefined) return { errors: [{ text: /^[@\w][^:]*$/.test(a.path) && !a.path.includes(".") ? `Paket yok: "${a.path}". Projede Paketler panelinden ekleyin (march.project.json › dependencies).` : `Dosya yok: ${a.path}` }] };
          // a stylesheet becomes a module that adopts it (constructed sheets: no <style>, nothing for the CSP to refuse);
          // it is kept by its path too, so an editor can replace its rules in the running page without a rebuild
          if (/\.css$/.test(a.path)) return { contents: `const s = new CSSStyleSheet(); s.replaceSync(${JSON.stringify(source)}); (globalThis.__marchSheets ??= []).push(s); (globalThis.__marchSheetsByPath ??= {})[${JSON.stringify(a.path.replace(/^\//, ""))}] = s; document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; export default s;`, loader: "js" };
          if (/\.json$/.test(a.path)) return { contents: source, loader: "json" };
          if (/\.(md|txt|svg)$/.test(a.path)) return { contents: source, loader: "text" };
          const t1 = performance.now();
          try {
            const r = compile(source, { filename: a.path, sourceMarks: !release, i18n });
            for (const x of [...r.texts, ...r.keys]) found.add(x);
            modules[a.path] = r.code;
            say(`✓ ${a.path} · ${ms(t1)}`, "success");
            return { contents: r.code, loader: "ts", warnings: r.warnings.map((text) => ({ text })) };
          } catch (err) {
            const e = err as { line?: number; column?: number; message?: string };
            return { errors: [{ text: String(e.message ?? err).replace(/^March compile error in [^:]+(:\d+:\d+)?: /, ""), location: { file: a.path, line: e.line ?? 1, column: Math.max(0, (e.column ?? 1) - 1) } }] };
          }
        });
      },
    };
    try {
      const out = await tl.esbuild.build({ entryPoints: [entry], bundle: true, write: false, format: "esm", target: "es2022", plugins: [...(pkg ? [pkg] : []), memory], logLevel: "silent", outfile: "preview.js", metafile: true,
        ...(release ? { minify: true, legalComments: "none", sourcemap: false } : { sourcemap: "external" }) });
      const files = out.outputFiles ?? [], code = files.find((f) => !f.path.endsWith(".map"))?.text ?? "", map = files.find((f) => f.path.endsWith(".map"))?.text;
      const inputs: Record<string, number> = {};
      for (const o of Object.values(out.metafile?.outputs ?? {})) for (const [k, v] of Object.entries(o.inputs)) inputs[k.replace(/^files:/, "")] = (inputs[k.replace(/^files:/, "")] ?? 0) + v.bytesInOutput;
      const r = { ok: true, code, ...(map ? { map } : {}), inputs, texts: [...found].sort((a, b) => a.localeCompare(b, "tr")), modules, at: Date.now() };
      // kept even when another tab came to the front meanwhile: showing this one again needs no build
      if (i18n) memo.set(key, r);
      if (stale()) return null;
      for (const w of out.warnings) say(`⚠ ${where(w)}${w.text}`, "warn");
      texts.set(r.texts);
      say(t`Bitti${release ? t` (release)` : ""}: ${(code.length / 1024).toFixed(1)} KB paket · ${ms(t0)}`, "success");
      return r;
    } catch (err) {
      if (stale()) return null;
      const errors = (err as { errors?: Message[] }).errors ?? [{ text: String((err as Error)?.message ?? err) }];
      for (const e of errors) say(`✖ ${where(e)}${e.text}`, "error");
      say(t`Derleme başarısız: ${errors.length} hata · ${ms(t0)}`, "error");
      return { ok: false, code: "", texts: [...texts()], modules: {}, at: Date.now() };
    }
  }
  /** A compiled file as a JavaScript module (esbuild prints it: types gone, laid out the same way every time). */
  async function js(path: string, code: string): Promise<string> {
    const tl = await load();
    return (await tl.esbuild.transform(code, { loader: /\.jsx?$/.test(path) ? "js" : "ts", format: "esm", target: "es2022", sourcefile: path })).code;
  }
  /** A bundle minified (the Bundle tab's size: what an app built from it would ship before gzip). */
  async function minify(code: string): Promise<string> {
    const tl = await load();
    return (await tl.esbuild.transform(code, { loader: "js", format: "esm", target: "es2022", minify: true, legalComments: "none" })).code;
  }
  return { build, cached, texts, js, minify };
}

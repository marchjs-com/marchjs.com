// The site's languages: every text a visitor reads, its translations, and the files the site downloads for them.
//
// The site is written in Turkish and built with March's i18n option (march.config.js › i18n): every shown text (JSX
// text, the read attributes, {expression} children, toast messages) is looked up in the active language with its source
// text as the key, and so is every t`` text. This tool:
//   node tools/lang.mjs extract           every key, with the sections of the site it appears in → .march/lang-keys.json
//   node tools/lang.mjs check [codes…]    fails when a language file lacks a key (default: every language of LANGS)
//   node tools/lang.mjs ship <outdir>     writes <outdir>/lang/<code>/<bucket>.json, what the site downloads
//   node tools/lang.mjs build <outdir>    check, then ship (build.mjs, after march build)
//   node tools/lang.mjs todo <code>       the keys a language file lacks → .march/lang-todo-<code>.json (for a translator)
// The language files are lang/<code>.json: { "<source text>": "<translation>" }, every key in every file. A key already
// written in that language maps to itself (an English text in en.json); such entries are not shipped. The file of the
// language the site is written in (SOURCE_LANG, tr.json) holds only the texts that are not in it.
// What is downloaded: lang/<code>/core.json (the frame, the menu, the home page: at start-up) and one bucket per section
// of the site (loaded when a page of that section opens). core.json also carries which bucket each section reads.
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(here, "src");
const LANG = join(here, "lang");
const CACHE = join(here, ".march");
// a benchmark measures plain March: its files are not compiled with i18n (march.config.js › i18n.exclude)
export const EXCLUDE = ["src/bench/"];
// a section with fewer texts joins the shared "more" bucket (fewer files to deploy: budget.maxFiles)
const MIN_BUCKET = 250;
// data fields (in .ts modules) whose text a page shows, beside the ones the compiler reads (label, title, hint…)
const DATA_KEYS = ["desc", "description", "group", "sub", "body", "content", "note", "doc", "short", "quote", "detail", "category", "role", "caption", "text"];

/** The languages of the site, from src/lang/langs.ts (code list only). */
export function langs() {
  const src = readFileSync(join(SRC, "lang", "langs.ts"), "utf8");
  const list = src.match(/export const LANGS[^=]*=\s*\[([^\]]*)\]/)?.[1] ?? "";
  return [...list.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}
/** The language the site is written in (src/lang/langs.ts › SOURCE_LANG). */
export function sourceLang() {
  return readFileSync(join(SRC, "lang", "langs.ts"), "utf8").match(/export const SOURCE_LANG\s*=\s*"([^"]+)"/)?.[1] ?? "tr";
}

const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });

/** The section of the site a source file belongs to: its pages' first path segment, "ide", "api", or "core". */
function sectionOf(rel, showcase) {
  const parts = rel.split("/");
  // the home page is where most visits start: its texts come with the frame's (core)
  if (parts[0] === "pages") { const page = parts[1].replace(/\.(tsx|ts)$/, ""); return page === "home" ? "core" : page; }
  if (parts[0] === "home") return "core";
  if (parts[0] === "api-examples") return "api";
  if (parts[0] === "playground" || parts[0] === "ide") return "ide";
  if (parts[0] === "web") return "sites";
  if (parts[0] === "router-demo") return "navigation";
  if (/^motion-(hub|late|route-meta)\.tsx?$/.test(parts[0])) return "motion";
  if (parts[0] === "catalog" && parts.length > 3) {
    const page = showcase[`${parts[1]}/${parts[2]}`]?.page;
    if (page) return page.split("/")[1] || "core";
  }
  return "core";
}

/** Every key of the site: { key: [sections] }, from compiling every source file with the i18n option. */
export async function extract() {
  // the installed release's compiler (build.mjs installs it; resolved like any package, also from a parent folder)
  let march = here;
  while (!existsSync(join(march, "node_modules", "march", "compiler", "index.js")) && dirname(march) !== march) march = dirname(march);
  // MARCH_DIR: another March checkout (a local preview of unreleased March)
  march = process.env.MARCH_DIR || join(march, "node_modules", "march");
  const { compile } = await import(pathToFileURL(join(march, "compiler", "index.js")).href);
  const ts = (await import("typescript")).default;
  const showcase = JSON.parse(readFileSync(join(SRC, "catalog", "showcase.json"), "utf8"));
  const keys = new Map();
  const failed = [];
  for (const file of walk(SRC).filter((f) => /\.(tsx|ts|jsx)$/.test(f) && !f.endsWith(".d.ts"))) {
    const rel = relative(here, file).split("\\").join("/");
    if (EXCLUDE.some((x) => rel.startsWith(x))) continue;
    let r, found = [];
    try {
      const source = readFileSync(file, "utf8");
      if (file.endsWith(".ts")) {
        // a .ts module (data: the menu, the topics, option specs) is not JSX: its types go first (a generic `<T>` would
        // read as a tag), then the compiler collects its t`` texts and the read fields ({ label, title, hint… })
        const js = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText.replace(/(?<![\w$.])t `/g, "t`"); // TypeScript writes t`…` as t `…`
        r = compile(js, { filename: file.replace(/\.ts$/, ".js"), i18n: true });
      } else r = compile(source, { filename: file, i18n: true });
      // fields the menu and the pages show from data that the compiler does not count as read ({ desc: "…" })
      for (const m of source.matchAll(new RegExp(`\\b(?:${DATA_KEYS.join("|")})\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`, "g"))) {
        try { found.push(JSON.parse(`"${m[1]}"`)); } catch { /* not a plain string */ }
      }
    } catch (e) { failed.push(`${rel}: ${e.message.split("\n")[0]}`); continue; }
    const section = sectionOf(rel.slice("src/".length), showcase);
    for (const k of [...r.texts, ...r.keys, ...found.filter((x) => /\p{L}/u.test(x))]) {
      if (!k.trim()) continue;
      const s = keys.get(k) ?? new Set();
      s.add(section);
      keys.set(k, s);
    }
  }
  if (failed.length) throw new Error(`lang: could not read ${failed.length} file(s):\n  ${failed.join("\n  ")}`);
  const out = Object.fromEntries([...keys].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, s]) => [k, [...s].sort()]));
  mkdirSync(CACHE, { recursive: true });
  writeFileSync(join(CACHE, "lang-keys.json"), `${JSON.stringify(out, null, 1)}\n`);
  return out;
}

const read = (code) => { const f = join(LANG, `${code}.json`); return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null; };

/** The keys a language file lacks (null: no file). */
export function missing(keys, code) {
  const dict = read(code);
  // the language the site is written in: its file holds only the texts written in another one (an English label)
  if (code === sourceLang()) return dict ? [] : null;
  return dict ? Object.keys(keys).filter((k) => typeof dict[k] !== "string") : null;
}

/** Which bucket each section reads: its own when it has MIN_BUCKET texts outside core, else "more". */
function buckets(keys) {
  const count = new Map();
  for (const secs of Object.values(keys)) if (!secs.includes("core")) for (const s of secs) count.set(s, (count.get(s) ?? 0) + 1);
  return Object.fromEntries([...count].sort().map(([s, n]) => [s, n >= MIN_BUCKET ? s : "more"]));
}

/** Write <out>/lang/<code>/<bucket>.json for every language with a file (entries equal to their key left out). */
export function ship(keys, out) {
  const map = buckets(keys);
  const written = [];
  for (const code of langs()) {
    const dict = read(code);
    if (!dict) continue;
    const files = new Map([["core", {}]]);
    for (const [k, secs] of Object.entries(keys)) {
      const v = dict[k];
      if (typeof v !== "string" || v === k) continue;
      const targets = secs.includes("core") ? ["core"] : [...new Set(secs.map((s) => map[s]))];
      for (const b of targets) { if (!files.has(b)) files.set(b, {}); files.get(b)[k] = v; }
    }
    // texts the language file has beyond the collected keys (a value a component shows, written in by hand): with the
    // frame's, so wherever they are shown they are there
    for (const [k, v] of Object.entries(dict)) if (!(k in keys) && typeof v === "string" && v !== k) files.get("core")[k] = v;
    const dir = join(out, "lang", code);
    mkdirSync(dir, { recursive: true });
    for (const [b, m] of files) {
      writeFileSync(join(dir, `${b}.json`), JSON.stringify(b === "core" ? { sections: map, m } : { m }));
      written.push(`${code}/${b}`);
    }
  }
  return written;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd, ...rest] = process.argv.slice(2);
  const keys = await extract();
  const n = Object.keys(keys).length;
  if (cmd === "extract") console.log(`✔ lang: ${n} keys → .march/lang-keys.json`);
  else if (cmd === "check" || cmd === "build") {
    const codes = cmd === "check" && rest.length ? rest : langs();
    let bad = 0;
    for (const code of codes) {
      const miss = missing(keys, code);
      if (miss === null) { console.error(`✖ lang/${code}.json: no file`); bad++; continue; }
      if (miss.length) { bad++; console.error(`✖ lang/${code}.json: ${miss.length} of ${n} texts untranslated (node tools/lang.mjs todo ${code})`); for (const k of miss.slice(0, 10)) console.error(`    ${JSON.stringify(k)}`); }
    }
    if (bad) process.exit(1);
    console.log(`✔ lang: ${n} texts, translated in ${codes.join(", ")}`);
    if (cmd === "build") console.log(`✔ lang: ${ship(keys, rest[0] ?? join(here, "dist")).length} files → ${relative(here, rest[0] ?? join(here, "dist")) || "."}/lang`);
  } else if (cmd === "ship") {
    const files = ship(keys, rest[0] ?? join(here, "dist"));
    console.log(`✔ lang: ${files.length} files (${langs().length} languages)`);
  } else if (cmd === "todo") {
    const code = rest[0];
    const miss = missing(keys, code) ?? Object.keys(keys);
    writeFileSync(join(CACHE, `lang-todo-${code}.json`), `${JSON.stringify(miss, null, 1)}\n`);
    console.log(`lang/${code}.json: ${miss.length} keys to translate → .march/lang-todo-${code}.json`);
  } else { console.error("usage: node tools/lang.mjs extract | check [codes…] | ship <outdir> | build <outdir> | todo <code>"); process.exit(1); }
}

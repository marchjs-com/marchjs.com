// The site's language at run time: which one a visit gets, and the translation files it downloads.
//   startLang()       start-up (main.tsx): the remembered choice, else the browser's language, else DEFAULT_LANG; its
//                     first file is downloaded before the page is drawn
//   followSections()  the route table's chunk (start.tsx): each section's file is downloaded when one of its pages opens
// Files (tools/lang.mjs ship): lang/<code>/core.json (the frame, the menu, the home page, and which file each section
// reads) and one file per section of the site. Only the active language's files are downloaded, each once. Turkish, the
// language the texts are written in, also takes March's own Turkish pack (the components' texts).
import { messages, locale, effect, t } from "march";
import { loadLocale, startLocale, setFallbackLocale } from "march/i18n";
import { appUrl } from "march/base";
import { DEFAULT_LANG, LANGS } from "./langs.ts";

type Dict = Record<string, string>;
interface Pack { sections?: Record<string, string>; m?: Dict }

/** The section → file map (from core.json; the same in every language). */
let files: Record<string, string> = {};
/** The files already downloaded ("tr/charts"). */
const have = new Set<string>();
/** The section of the open page (start-up: the address's first segment; the route table's chunk makes it exact). */
let sectionOf = (p: string): string => p.split("/").filter(Boolean)[0] ?? "home";
/** The address under the site's base, with the 404 hand-over (?m-path=…) read too: "/en/forms/input". */
const address = (): string => {
  const l = globalThis.location;
  if (!l) return "/";
  return new URLSearchParams(l.search).get("m-path") ?? l.pathname.replace(new URL(appUrl(""), l.href).pathname, "/");
};
/** The language the address starts with (/en/navigation/language-picker → "en"), or null. */
export const addressLang = (): string | null => { const code = address().split("/")[1] ?? ""; return LANGS.includes(code) ? code : null; };
const here = (): string => { const parts = address().split("/").filter(Boolean); if (addressLang()) parts.shift(); return sectionOf(`/${parts.join("/")}`); };

const load = (code: string, file: string): Promise<Pack> => {
  have.add(`${code}/${file}`);
  return fetch(appUrl(`lang/${code}/${file}.json`)).then((r) => { if (!r.ok) throw new Error(`${r.status} lang/${code}/${file}.json`); return r.json() as Promise<Pack>; });
};
const get = (code: string, file: string): Promise<Pack> => load(code, file).catch(() => ({}));

/** A language's first download: core.json, then the open page's section file (both before setLocale switches). Without
 * core.json (offline, the build's prerender) the language is not applied: the page stays in the one it is written in. */
async function first(code: string): Promise<Dict> {
  const core = await load(code, "core").catch((e: unknown) => { have.delete(`${code}/core`); throw e; });
  files = core.sections ?? files;
  const own = files[here()];
  const page = own && !have.has(`${code}/${own}`) ? await get(code, own) : {};
  return { ...core.m, ...page.m };
}

/** Start-up: registers every language's files and applies the visitor's language. Resolves once its texts are here. */
export function startLang(): Promise<string> {
  // a text missing from the active language shows as written, not in English: the site is written in Turkish and
  // March's own texts in English, so neither is a fallback for the other ("und": undetermined, no messages)
  setFallbackLocale("und");
  for (const code of LANGS) {
    loadLocale(code, code === "tr"
      ? async () => { const [lib, own] = await Promise.all([import("march/i18n/tr"), first(code)]); return { ...lib.default, ...own }; }
      : () => first(code));
  }
  // the build's prerender (march build, at http://prerender.invalid) writes every page in the default language: not in
  // the build machine's language, and with no remembered choice
  const prerender = globalThis.location?.hostname === "prerender.invalid";
  // the language the address names (/en/…) wins over the remembered one: a shared link opens in its language
  return startLocale({ available: LANGS, default: DEFAULT_LANG, requested: addressLang(), ...(prerender ? { detect: false, persist: false } : {}) });
}

/** A language's file of a section, downloaded once (also while another request for it is on the way). */
const loading = new Map<string, Promise<void>>();
function want(code: string, file: string): Promise<void> {
  const k = `${code}/${file}`;
  let p = loading.get(k);
  if (!p) {
    p = have.has(k) ? Promise.resolve() : get(code, file).then((x) => { if (x.m) messages(code, x.m); });
    loading.set(k, p);
  }
  return p;
}

/** The active language's texts of a section ("forms", "ide"): the route table waits for them before it draws a page of
 * that section, so a component that reads a text once (a key-value list, a panel title) gets it translated. */
export function sectionReady(section: string): Promise<void> {
  const code = locale.peek(), file = files[section];
  return file && LANGS.includes(code) ? want(code, file) : Promise.resolve();
}

/** The route table's chunk: the exact section of a path, and after a language switch the open section's file. */
export function followSections(of: (path: string) => string, path: () => string): void {
  sectionOf = of;
  effect(() => {
    const code = locale(), file = files[of(path())];
    if (file && LANGS.includes(code)) void want(code, file);
  });
}

// Lists the site hands to March components (a rail's items, the menu, a trail, a key-value list, MarchIDE's panels):
// the component draws their texts itself, so the i18n build cannot reach them. tx() and live() show those fields in
// the active language. They live here, in start-up's chunk, so a page or a lazy part that imports them pulls in no
// other chunk (in a chunk of their own, the packer may group them with the side menu).

/** The fields of a list item that people read. */
// (not `group`: a menu matches its groups by name)
const FIELDS = ["label", "sub", "title", "desc", "description", "short", "hint"] as const;

/** The items with their read fields in the active language (other fields, and nested `siblings`, as they are or the same
 * way). `extra`: more fields to show translated (a key-value list's `value`). */
export function tx<T extends object>(items: readonly T[], extra: readonly string[] = []): T[] {
  return items.map((it) => {
    const out = { ...it } as Record<string, unknown>;
    for (const f of [...FIELDS, ...extra]) if (typeof out[f] === "string" && out[f]) out[f] = t(out[f] as string);
    if (Array.isArray(out.siblings)) out.siblings = tx(out.siblings as object[]);
    if (Array.isArray(out.children)) out.children = tx(out.children as object[]);
    return out as T;
  });
}

/** The same items, kept: their read fields become functions that answer in the active language. For a list a
 * component keeps by identity and reads with `val()` (MarchIDE's panels: a new object would draw the panel again).
 * Functions, not getters: a component that copies an item (`{ ...panel }`) keeps a function, while a getter would be
 * read once and its first language kept (the dock's tab titles stayed in it). */
export function liveTexts<T extends object>(items: T[]): T[] {
  for (const it of items) {
    for (const f of FIELDS) {
      const src = (it as Record<string, unknown>)[f];
      if (typeof src === "string" && src) (it as Record<string, unknown>)[f] = () => t(src);
    }
  }
  return items;
}

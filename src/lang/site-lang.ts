// The site's language at run time: which one a visit gets, and the translation files it downloads.
//   startLang()       start-up (main.tsx): the remembered choice, else the browser's language, else DEFAULT_LANG; its
//                     first file is downloaded before the page is drawn
//   followSections()  the route table's chunk (start.tsx): each section's file is downloaded when one of its pages opens
// Files (tools/lang.mjs ship): lang/<code>/core.json (the frame, the menu, the home page, and which file each section
// reads) and one file per section of the site. Only the active language's files are downloaded, each once. Turkish, the
// language the texts are written in, also takes March's own Turkish pack (the components' texts).
import { messages, locale, effect } from "march";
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
const here = (): string => sectionOf(globalThis.location?.pathname.replace(new URL(appUrl(""), globalThis.location.href).pathname, "/") ?? "/");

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
  return startLocale({ available: LANGS, default: DEFAULT_LANG });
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

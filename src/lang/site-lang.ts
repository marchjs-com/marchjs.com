// The site's language at run time: which one a visit gets, and the translation files it downloads.
//   startLang()       start-up (main.tsx): the remembered choice, else the browser's language, else DEFAULT_LANG; its
//                     first file is downloaded before the page is drawn
//   followSections()  the route table's chunk (start.tsx): each section's file is downloaded when one of its pages opens
// Files (tools/lang.mjs ship): lang/<code>/core.json (the frame, the menu, the home page, and which file each section
// reads) and one file per section of the site. Only the active language's files are downloaded, each once. Turkish, the
// language the texts are written in, also takes March's own Turkish pack (the components' texts).
import { messages, locale, effect } from "march";
import { loadLocale, startLocale } from "march/i18n";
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
  for (const code of LANGS) {
    loadLocale(code, code === "tr"
      ? async () => { const [lib, own] = await Promise.all([import("march/i18n/tr"), first(code)]); return { ...lib.default, ...own }; }
      : () => first(code));
  }
  return startLocale({ available: LANGS, default: DEFAULT_LANG });
}

/** The route table's chunk: the exact section of a path, and each section's file downloaded when a page of it opens. */
export function followSections(of: (path: string) => string, path: () => string): void {
  sectionOf = of;
  effect(() => {
    const code = locale(), file = files[of(path())];
    if (!file || have.has(`${code}/${file}`) || !LANGS.includes(code)) return;
    void get(code, file).then((p) => { if (p.m) messages(code, p.m); });
  });
}

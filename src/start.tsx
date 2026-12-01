// Start-up's last step, in the route table's chunk (routes.ts re-exports it): the router, then the app drawn — or, on a
// prerendered page, hydrated. The entry (main.tsx) only loads: the router and the renderer arrive with the route table,
// which is needed before anything is drawn anyway, so the entry stays small and nothing waits longer.
import { render, effect, locale, setLocale, untrack } from "march";
import { createRouter, Router, path } from "march/router";
import { langBase } from "march/router/lang";
import { followSections } from "./lang/site-lang.ts";
import { LANGS } from "./lang/langs.ts";
import { isIdePage } from "./playground/ide-pages.ts";
import { skeleton } from "march/lazy";
import type * as Table from "./routes.ts";

/** What the router shows while a page loads. */
const PAGE_LOADING = <div class="m-loader" role="status" aria-label="Yükleniyor"><span class="m-loading m-spin-lg" /></div>
/** A page that is not here 100 ms after a click: its heading, lead and two cards as skeletons (no layout jump). */
const PAGE_SKELETON = () => <div class="sc-page-skel" role="status" aria-label="Yükleniyor">{skeleton("text")}{skeleton("card")}{skeleton("card")}</div>

/** Called by main.tsx once the route table is here (`table`: this chunk's routes.ts). */
export async function start(table: typeof Table, el: HTMLElement | null, hydrateChunk: Promise<typeof import("march/seo/hydrate")> | null): Promise<void> {
  // in an iframe, a reload that went back to the frame's first address returns to the page it showed
  table.restoreFrameRoute();
  // every page sits in the shell layout (kept alive while pages change)
  // every address starts with the language (/en/navigation/language-picker): a shared link opens in its language, and
  // the language menu moves to the same page's address in the new one
  createRouter({ mode: "history", base: langBase({ codes: LANGS, get: locale, set: (code) => void setLocale(code) }), routes: table.ROUTES,
    outlets: table.OUTLETS, title: table.pageTitle });
  // the translations of a section arrive when one of its pages opens (MarchIDE's pages share one file)
  followSections((p) => (isIdePage(p) ? "ide" : p.split("/").filter(Boolean)[0] ?? "home"), path);
  // the tab's title follows a language switch too (the router writes it on each navigation)
  effect(() => { locale(); const p = untrack(path); if (globalThis.document) document.title = table.pageTitle({ path: p } as Parameters<typeof table.pageTitle>[0]); });
  if (!el) return;
  const app = () => <Router loading={PAGE_LOADING} skeleton={PAGE_SKELETON} />;
  if (hydrateChunk) (await hydrateChunk).hydrate(app, el); else render(app, el);
  document.getElementById("m-boot")?.remove();
}

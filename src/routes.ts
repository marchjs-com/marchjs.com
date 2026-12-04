// The route table: every page's path, title and lazy loader. A start-up chunk of its own (budget.boot, grouped with
// the shell pieces), not part of the entry: adding a page adds a line here and a chunk, never entry bytes
// (test/entry-pages.test.js checks it).
import type { RouteTarget } from "march/router";
import { t } from "march";
import { PAGES, SUB_PAGES } from "./nav.ts";
import { HUB_BASES } from "./topic-titles.gen.ts";
import { SHELL, setPages } from "./app.tsx";
import GEN from "./routes.gen.js";
import { IDE_PAGES, isIdePage } from "./playground/ide-pages.ts";
import { sectionReady } from "./lang/site-lang.ts";
export { restoreFrameRoute } from "./frame-reload.ts";
// start-up's last step (main.tsx calls it): the router and the renderer come with this chunk, not with the entry
export { start } from "./start.tsx";

const ROUTER_DEMO = () => import("./router-demo/_layout.tsx");
// the component page template: a title, the page in its Outlet, Previous / Next (component-page/_layout.tsx)
const COMPONENT_PAGE = () => import("./component-page/_layout.tsx");
// MarchIDE: a layout shared by every page that is the IDE (IDE_PAGES, /ide…): kept while moving between them,
// so only the next page's ide.json loads (playground/march-ide.tsx); the page under it is empty (pages/ide.tsx)
const MARCH_IDE = () => import("./playground/march-ide.tsx");
/** Lazy page loaders (path → module): generated from src/pages/ by `march gen routes` (a page file is the only line a
 * new page adds); the start page is pages/home.tsx. */
export const LOADERS: Record<string, () => Promise<unknown>> = { ...GEN, "/": GEN["/home"] };

const ROUTER_TITLE = "Yönlendirici";
export const ROUTES = {
  ...Object.fromEntries(PAGES.map((p) => [p.path, { load: LOADERS[p.path], layouts: [SHELL], title: p.title }])),
  // page transitions demo: its tabs and tile pages (the page module picks each one's transition)
  "/transitions/*": { load: LOADERS["/transitions"], layouts: [SHELL], title: PAGES.find((p) => p.path === "/transitions")?.title },
  // MarchIDE: /ide (its built-in files), /ide/<path> (<path>/ide.json) and the pages that are MarchIDE (exact routes:
  // they win over their section's wildcard)
  "/ide": { load: LOADERS["/ide"], layouts: [SHELL, MARCH_IDE], title: "MarchIDE" },
  "/ide/*": { load: LOADERS["/ide"], layouts: [SHELL, MARCH_IDE], title: "MarchIDE" },
  ...Object.fromEntries(Object.keys(IDE_PAGES).map((p) => [p, { load: LOADERS["/ide"], layouts: [SHELL, MARCH_IDE] }])),
  // error codes: /e lists them, /e/<code> explains one (the link in every March error message; pages/e.tsx)
  "/e": { load: LOADERS["/e"], layouts: [SHELL], title: "Hata kodları" },
  "/e/*": { load: LOADERS["/e"], layouts: [SHELL], title: "Hata kodları" },
  // API page: /api/<subpath>/<name> opens one export (the same page module)
  "/api/*": { load: LOADERS["/api"], layouts: [SHELL], title: "API", keep: true },
  // sections with one page per topic (topics.ts): the section's page module draws the overview and each topic
  ...Object.fromEntries(HUB_BASES.map((base) => [`${base}/*`, { load: LOADERS[base], layouts: [SHELL], title: PAGES.find((p) => p.path === base)?.title }])),
  // motion library pages (/motion/svg, /motion/morph…): one route, each page its own lazy chunk
  "/motion/*": { load: () => import("./motion-hub.tsx"), layouts: [SHELL], title: "Hareket" },
  // router demo: a section layout under the shell (nested, kept while its tabs change) and a record page that opens
  // beside (named outlet), over the list (modal route) or in full (direct visit)
  "/navigation/router": { load: () => import("./router-demo/list.tsx"), layouts: [SHELL, ROUTER_DEMO], title: ROUTER_TITLE },
  "/navigation/router/about": { load: () => import("./router-demo/about.tsx"), layouts: [SHELL, ROUTER_DEMO], title: ROUTER_TITLE },
  "/navigation/router/item/:id": { load: () => import("./router-demo/item.tsx"), layouts: [SHELL], title: ROUTER_TITLE },
  // the component page template, showing MarchIDE (/ide) in its middle
};
// a page is drawn once its section's translations are here too (src/lang/site-lang.ts): a component that reads a text
// once (a key-value list, a panel title) gets it in the visitor's language. The loader keeps its source key (`.m`, the
// build manifest's preload)
for (const [pattern, r] of Object.entries(ROUTES) as [string, { load?: () => Promise<unknown> }][]) {
  const load = r.load;
  if (!load) continue;
  const section = isIdePage(pattern) ? "ide" : pattern.split("/").filter(Boolean)[0] ?? "home";
  r.load = Object.assign(() => Promise.all([load(), sectionReady(section)]).then(([m]) => m), load);
}
export const OUTLETS = { aside: { "/item/:id": () => import("./router-demo/item.tsx") } };

const titleOf = (p: string): string | undefined => (p.startsWith("/navigation/router") ? ROUTER_TITLE : (PAGES.find((x) => x.path === p) ?? SUB_PAGES.find((x) => p === x.path || p.startsWith(`${x.path}/`)))?.title);
// paths and titles only: descriptions, groups and icons (nav-meta.ts) load with the side menu, not at start-up
setPages([...PAGES, ...SUB_PAGES.map((p) => ({ ...p, sub: true }))], titleOf);
/** Document title of a route. */
export const pageTitle = (to: RouteTarget): string => { const title = to.path !== "/" && titleOf(to.path); return title ? `${t(title)} · MarchJS` : t`MarchJS · Vitrin`; };

#!/usr/bin/env node
// Every March Project of the examples (their root ide.json's "projects/<name>" entries) opened in MarchIDE's layout
// "project" in a headless browser, on the built site (dist/) served with its CSP. A project passes when it opens, its
// app builds and is drawn in the preview without a run error, and, with every code file opened (each opened file is
// type checked), the Problems list is empty, and every side panel (Explorer, Search, Outline, Source Control and any
// other registered activity) opens without a console error or an uncaught exception. A fresh project must start with
// 0 problems, closes a dirty new file with each answer of the "save?" dialog (save, don't save, Esc) without
// freezing (the first project), in the default arrangement: Explorer | Search | Outline at the left (19 %) over
// Source Control (55 / 45, when it runs), the editors over Output | Problems | Terminal in the middle (41 %, 75 / 25),
// the preview alone at the right (40 %).
//   node tools/check-projects.mjs                       every project
//   node tools/check-projects.mjs landing-product      those projects
// Browser: $BROWSER_PATH, else Edge / Chrome in the usual places (tools/lib/headless.mjs).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { openHeadless, sleep, ROOT } from "./lib/headless.mjs";

const argv = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const EXAMPLES = /export const EXAMPLES = "([^"]+)"/.exec(readFileSync(join(ROOT, "src/playground/examples.ts"), "utf8"))[1];
const CI = !!process.env.GITHUB_ACTIONS;
const b = await openHeadless({ csp: true });
await b.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
// the list: read in the page (the examples' root ide.json, as MarchIDE reads it; connect-src allows it)
await b.send("Page.navigate", { url: `${b.base}/` });
await sleep(1500);
const listed = (await b.ev(`fetch(${JSON.stringify(EXAMPLES + "ide.json")}).then((r) => r.json()).then((o) => Object.keys(o).filter((k) => k.startsWith("projects/")).map((k) => k.slice(9)))`)) ?? [];
const names = argv.length ? argv : listed;
if (!names.length) { console.error("✖ no projects in the examples' ide.json"); process.exit(1); }
const C = "globalThis.__marchProjectCheck";
const wait = async (expr, s) => { for (let k = 0; k < s * 2; k++) { if (await b.ev(expr)) return true; await sleep(500); } return false; };
/** What is wrong with a fresh project's arrangement (the default preset): [] when it is exactly the user's default. */
function layoutIssues(t, scm) {
  const out = [], near = (a, b) => Math.abs(a - b) <= 0.03, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const cols = t?.row;
  if (!cols || cols.length !== 3) return [`expected 3 columns, got ${JSON.stringify(t).slice(0, 200)}`];
  const [left, mid, right] = cols;
  if (!near(left.w, 0.19) || !near(mid.w, 0.41) || !near(right.w, 0.4)) out.push(`column widths ${left.w} / ${mid.w} / ${right.w} (want .19 / .41 / .40)`);
  // the left column: Explorer | Search | Outline, with Source Control in a group of its own under it (55 / 45)
  const side = scm ? left.n.col?.[0] : { w: 1, n: left.n }, git = scm ? left.n.col?.[1] : null;
  if (!side || !same(side.n.tabs, ["explorer", "search", "outline"]) || side.n.active !== "explorer") out.push(`left group ${JSON.stringify(left.n)}`);
  if (scm && (!git || !same(git.n.tabs, ["act:scm"]) || !near(side.w, 0.55) || !near(git.w, 0.45))) out.push(`left column: Source Control under the files (55 / 45): ${JSON.stringify(left.n)}`);
  if (!same(right.n.tabs, ["preview"])) out.push(`right group ${JSON.stringify(right.n)}`);
  const rows = mid.n.col;
  if (!rows || rows.length !== 2) out.push(`middle column should be editors over the output group: ${JSON.stringify(mid.n).slice(0, 200)}`);
  else {
    const [top, bottom] = rows;
    if (!near(top.w, 0.75) || !near(bottom.w, 0.25)) out.push(`middle heights ${top.w} / ${bottom.w} (want .75 / .25)`);
    if (!top.n.tabs?.length || !top.n.tabs.every((x) => x.startsWith("f:"))) out.push(`editor group ${JSON.stringify(top.n)}`);
    const want = ["output", "problems", "terminal"];
    // the bottom group starts with these (Diller, AI, the key vault follow them)
    if (!same(bottom.n.tabs?.slice(0, want.length), want) || bottom.n.active !== "output") out.push(`bottom group ${JSON.stringify(bottom.n)} (want ${want.join(", ")} first, output in front)`);
  }
  return out;
}
/** The activity bar's buttons follow the dock: a panel hidden through its group unmarks its button; pressing the
 *  button shows the panel and marks it; pressing it again hides it. Source Control when it runs, else Search. */
async function consoleIssues() {
  const out = [];
  await b.ev(`${C}.openPanel("output")`); await sleep(600);
  for (const [what, sel] of [["the Debug / Release switch", ".sc-console-tools .sc-build-mode"], ["Son derlemeyi göster", ".sc-console-tools .sc-console-out"]]) if (!(await b.ev(`!!document.querySelector(${JSON.stringify(sel)})`))) out.push(`Çıktı: no ${what}`);
  const globe = `[...document.querySelectorAll(".sc-console-tools button")].find((x) => /dilleri|Derleme çıktısına/.test(x.getAttribute("aria-label") ?? ""))`;
  if (!(await b.ev(`(() => { const g = ${globe}; g?.click(); return !!g })()`))) out.push("Çıktı: no languages button");
  else { await sleep(600); if (!(await b.ev(`!!document.querySelector(".sc-console-langs .sc-lang")`))) out.push("Çıktı: the languages button did not show the languages"); await b.ev(`${globe}?.click()`); }
  return out;
}
async function activityIssues() {
  const out = [], panels = (await b.ev(`${C}.panels()`)) ?? [];
  const id = panels.includes("act:scm") ? "act:scm" : "search";
  const marked = () => b.ev(`document.querySelector('.m-ab [data-view="${id}"]')?.getAttribute("aria-selected") === "true"`);
  const press = () => b.ev(`(() => { const x = document.querySelector('.m-ab [data-view="${id}"]'); x?.click(); return !!x })()`);
  const shown = () => b.ev(`${C}.visible(${JSON.stringify(id)})`);
  await b.ev(`${C}.openPanel(${JSON.stringify(id)})`); await sleep(500);
  if (!(await press())) return [`activity bar: no button for ${id}`];
  await sleep(500);
  // the press on a shown panel hid it; show it again, then hide it through its group as a user would
  if (!(await shown())) { await press(); await sleep(500); }
  if (!(await shown()) || !(await marked())) out.push(`activity bar: pressing ${id} should show it and mark the button (shown ${await shown()}, marked ${await marked()})`);
  await b.ev(`${C}.collapsePanel(${JSON.stringify(id)})`); await sleep(500);
  if (await shown()) out.push(`activity bar: ${id} still shows after its group collapsed`);
  if (await marked()) out.push(`activity bar: ${id}'s button stays marked after its panel was hidden`);
  await press(); await sleep(500);
  if (!(await shown()) || !(await marked())) out.push(`activity bar: pressing ${id} did not show and mark it`);
  await press(); await sleep(500);
  if (await shown()) out.push(`activity bar: pressing ${id} again did not hide it`);
  await b.ev(`${C}.openPanel(${JSON.stringify(id)})`); await sleep(300);
  return out;
}
/** Ctrl+K opens the site's command palette from the code editor and from inside the preview frame (the frame's keys
 *  go to the page: preview-host.tsx). [] when all is well. */
async function paletteIssues() {
  const out = [];
  const open = () => b.ev(`!!document.querySelector(".m-palette")`);
  const shut = async () => { await b.ev(`document.querySelector(".m-pal-input")?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`); await sleep(400); };
  const press = (target) => `(() => { const el = ${target}; if (!el) return false; el.focus?.(); el.dispatchEvent(new (el.ownerDocument.defaultView.KeyboardEvent)("keydown", { key: "k", code: "KeyK", ctrlKey: true, bubbles: true, cancelable: true })); return true })()`;
  for (const [where, target] of [["the code editor", `[...document.querySelectorAll(".m-source-editor .ce-input")].find((t) => t.offsetParent)`], ["the preview", `document.querySelector(".pj-pv-host iframe")?.contentDocument?.body`]]) {
    if (!(await b.ev(press(target)))) { out.push(`Ctrl+K: no ${where} to press it in`); continue; }
    await sleep(500);
    if (!(await open())) out.push(`Ctrl+K in ${where} did not open the command palette`);
    await shut();
  }
  return out;
}
/** Picking an outline item selects exactly its name in the editor, also in a CRLF file with Turkish letters and emoji
 *  before the symbols (the editor holds LF; every offset must be counted in that text). [] when all is well. */
/** Import help with the project's own files: `from "./` lists its folders and files, a name another file exports is
 *  offered with its import line, Ctrl+. on an unimported one adds it. [] when all is well. */
async function importIssues() {
  const lib = "/src/__check/lib.ts", f = "/src/__check-imports.ts", out = [];
  await b.ev(`${C}.writeRaw(${JSON.stringify(lib)}, "export function checkHelperValue() { return 1 }\\n")`);
  await b.ev(`${C}.writeRaw(${JSON.stringify(f)}, "")`); await sleep(1200);
  const ask = async (text, caret) => {
    for (let k = 0; k < 16; k++) { const r = await b.ev(`${C}.complete(${JSON.stringify(f)}, ${JSON.stringify(text)}, ${caret})`); if (r?.length) return r; await sleep(500); }
    return [];
  };
  let text = 'import { x } from "./__check/"\n';
  let items = await ask(text, text.indexOf("/\"") + 1);
  if (!items.some((i) => /^lib/.test(i.label))) out.push(`imports: \`from "./__check/"\` did not list lib.ts (${items.map((i) => i.label).slice(0, 8).join(", ")})`);
  text = "export const v = checkHelperVal";
  items = await ask(text, text.length);
  const it = items.find((i) => i.label === "checkHelperValue");
  if (!it) out.push("imports: an export of another project file was not offered");
  else if (it.head !== 'import { checkHelperValue } from "./__check/lib.ts"') out.push(`imports: the import line was ${JSON.stringify(it.head)}`);
  text = "export const v = checkHelperValue()\n";
  const fixes = (await b.ev(`${C}.fixes(${JSON.stringify(f)}, ${JSON.stringify(text)}, 17, 33)`)) ?? [];
  if (!fixes.some((x) => /__check\/lib/.test(x))) out.push(`imports: Ctrl+. offered no import (${fixes.join(" | ")})`);
  await b.ev(`${C}.remove(${JSON.stringify(f)})`); await b.ev(`${C}.remove(${JSON.stringify(lib)})`); await sleep(300);
  return out;
}
/** Paketler: a package added by name@version goes into march.project.json; a file importing it builds with the
 *  package's code in the bundle and has no problem (its types reached the editor); removed, the import fails again
 *  and the list is as it was. [] when all is well. */
async function packageIssues() {
  const f = "/src/__check-pkg.ts", out = [];
  const before = (await b.ev(`${C}.packages()`)) ?? {};
  const err = await b.ev(`${C}.addPackage("nanoid@5.0.9")`);
  if (err) return [`packages: adding nanoid@5.0.9: ${err}`];
  const deps = await b.ev(`${C}.packages()`);
  if (deps?.nanoid !== "5.0.9") out.push(`packages: march.project.json › dependencies is ${JSON.stringify(deps)}`);
  await b.ev(`${C}.writeRaw(${JSON.stringify(f)}, ${JSON.stringify('import { nanoid } from "nanoid"\nexport const id: string = nanoid(8)\nexport default function App() { return id }\n')})`); await sleep(500);
  const built = await b.ev(`${C}.buildFile(${JSON.stringify(f)})`);
  if (!built?.ok) out.push("packages: a file importing nanoid did not build");
  else if (!(built.packages?.nanoid > 0)) out.push(`packages: nanoid's code is not in the bundle (${JSON.stringify(built.packages)})`);
  await b.ev(`${C}.packageTypes()`);
  await b.ev(`${C}.open(${JSON.stringify(f)})`);
  let probs = [];
  for (let k = 0; k < 16; k++) { await sleep(500); probs = ((await b.ev(`${C}.problems()`)) ?? []).filter((p) => p.includes("__check-pkg")); if (!probs.length && k >= 5) break; }
  if (probs.length) out.push(`packages: problems in a file importing nanoid: ${probs.join(" | ")}`);
  await b.ev(`${C}.close(${JSON.stringify(f)})`); await sleep(300);
  await b.ev(`${C}.removePackage("nanoid")`); await sleep(300);
  const gone = await b.ev(`${C}.buildFile(${JSON.stringify(f)})`);
  if (gone?.ok) out.push("packages: after removing nanoid its import still built");
  await b.ev(`${C}.remove(${JSON.stringify(f)})`); await sleep(300);
  if (JSON.stringify((await b.ev(`${C}.packages()`)) ?? {}) !== JSON.stringify(before)) out.push("packages: the list did not go back");
  return out;
}
async function outlineIssues() {
  const f = "/src/__check-outline.tsx", out = [];
  const raw = ["// Türkçe: İşığı ılık öğün 😀 — şemsiye", "const BRAND = { name: \"HADİ\", mark: \"✨\" }", "export function SiteNav(props: { brand: typeof BRAND }) {", "  const ünlü = \"çğış\"", "  return props", "}", "export default function App() { return SiteNav({ brand: BRAND }) }", ""].join("\r\n");
  await b.ev(`${C}.writeRaw(${JSON.stringify(f)}, ${JSON.stringify(raw)})`); await sleep(500);
  await b.ev(`${C}.open(${JSON.stringify(f)})`); await sleep(2500);
  const items = (await b.ev(`${C}.outlineItems()`)) ?? [];
  if (items.length < 4) out.push(`outline: only ${items.length} items for ${f}`);
  for (let i = 0; i < items.length; i++) {
    await b.ev(`${C}.pickOutline(${i})`); await sleep(400);
    const sel = await b.ev(`${C}.selection()`);
    // an unnamed default export selects nothing (a caret at its keyword): every named one selects its name
    if (sel !== items[i].name && !(sel === "" && items[i].from === items[i].to)) out.push(`outline: picking "${items[i].name}" selected ${JSON.stringify(sel)}`);
  }
  // the file went back to disk with its own line ending (saved unchanged: still CRLF)
  await b.ev(`${C}.close(${JSON.stringify(f)})`); await sleep(400);
  await b.ev(`${C}.remove(${JSON.stringify(f)})`); await sleep(300);
  return out;
}
/** Closing a dirty new file with each answer of the "save?" dialog finishes, and the page stays responsive (a
 *  preview tab is open first, made the way a user makes one: a click on a file in the explorer). [] when all is well. */
async function closeIssues() {
  const out = [];
  const alive = async () => (await b.ev("1 + 1", 4000)) === 2;
  const button = (label) => `(() => { const d = [...document.querySelectorAll('[role=alertdialog], [role=dialog]')].pop(); const x = d && [...d.querySelectorAll('button')].find((e) => e.textContent.trim() === ${JSON.stringify(label)}); if (x) x.click(); return !!x })()`;
  await b.ev(`document.querySelector('.m-tv-row[data-id="/src/styles.css"]')?.click()`); await sleep(800);
  for (const [answer, how] of [["save", "Kaydet"], ["discard", "Kaydetme"], ["cancel", "Escape"]]) {
    // a new file each round, as a user makes one (the last round's saved text must not make this one clean)
    const f = `/src/__check-close-${answer}.tsx`;
    await b.ev(`${C}.newDirty(${JSON.stringify(f)}, "sdf")`); await sleep(800);
    await b.ev(`${C}.close(${JSON.stringify(f)})`); await sleep(600);
    const asked = how === "Escape"
      ? await b.ev(`(() => { const d = [...document.querySelectorAll('[role=alertdialog]')].pop(); if (!d) return false; d.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); return true })()`)
      : await b.ev(button(how));
    if (!asked) { out.push(`close (${answer}): no "save?" dialog`); continue }
    await sleep(1500);
    if (!(await alive())) { out.push(`close (${answer}): the page stopped responding`); return out }
    const open = ((await b.ev(`${C}.tabs()`)) ?? []).includes(f), saved = await b.ev(`${C}.saved(${JSON.stringify(f)})`);
    if (answer === "cancel" ? !open : open) out.push(`close (${answer}): the tab is ${open ? "still open" : "gone"}`);
    if (answer === "save" && saved !== "sdf") out.push(`close (save): saved text ${JSON.stringify(saved)}`);
    if (answer === "discard" && saved !== "") out.push(`close (discard): saved text ${JSON.stringify(saved)}`);
    // the kept tab of "cancel" goes without its edits, for the next round
    if (open) { await b.ev(`${C}.close(${JSON.stringify(f)})`); await sleep(500); await b.ev(button("Kaydetme")); await sleep(800) }
    await b.ev(`${C}.remove(${JSON.stringify(f)})`); await sleep(300);
  }
  return out;
}
/** The preview toolbar's theme picker applies the whole theme in the frame (not only light / dark): choosing another
 *  theme changes the app's --m-primary, and choosing the page's theme again brings it back. */
async function themeIssues() {
  const themes = (await b.ev(`${C}.themes()`)) ?? [];
  const before = await b.ev(`${C}.frameVar("--m-primary")`);
  for (const id of themes) {
    await b.ev(`${C}.setTheme(${JSON.stringify(id)})`); await sleep(1500);
    const now = await b.ev(`${C}.frameVar("--m-primary")`);
    if (now && now !== before) { await b.ev(`${C}.setTheme("")`); await sleep(1000); const back = await b.ev(`${C}.frameVar("--m-primary")`); return back === before ? [] : [`theme: back to the page's theme, --m-primary is ${back} (was ${before})`]; }
  }
  await b.ev(`${C}.setTheme("")`);
  return [`theme: no theme of the picker (${themes.join(", ")}) changed the preview's --m-primary (${before})`];
}
const failed = [];
const t0 = performance.now();
for (const name of names) {
  const route = `/ide/projects/${name}`, t1 = performance.now(), why = [];
  // each project starts as a first visit: the arrangement the user saves is shared by every project (one layout for
  // the IDE), so the previous project's panel step must not decide what this one opens in. The IDE is left first (the
  // start page): an IDE still on screen writes its arrangement again after a change, after the clear
  await b.send("Page.navigate", { url: `${b.base}/` }); await sleep(1200);
  await b.ev(`(() => { for (const k of Object.keys(localStorage)) if (/^sc\\.(march-project|project\\.tabs)/.test(k)) localStorage.removeItem(k); return true })()`);
  const errsFrom = b.errs.length;
  await b.send("Page.navigate", { url: `${b.base}/?m-path=${encodeURIComponent(route)}` });
  if (!(await wait(`${C}?.ready()`, 40))) why.push("the project did not open");
  else {
    // a fresh project (the browser's profile is new) opens in the default arrangement
    await wait(`(() => { const t = ${C}.layout(); return !!t?.row?.[1]?.n?.col })()`, 10);
    const scmOn = ((await b.ev(`${C}.panels()`)) ?? []).includes("act:scm");
    why.push(...layoutIssues(await b.ev(`${C}.layout()`), scmOn).map((x) => `layout: ${x}`));
    // every code file once: opening it starts its type check
    const files = (await b.ev(`${C}.files()`)) ?? [];
    for (const f of files) { await b.ev(`${C}.open(${JSON.stringify(f)})`); await sleep(1200); }
    if (!(await wait(`${C}.drawn() && !${C}.building()`, 60))) why.push(`the app was not drawn (build ${await b.ev(`${C}.buildOk()`)})`);
    const err = await b.ev(`${C}.runError()`);
    if (err) why.push(`run error: ${err}`);
    await sleep(3000);
    const probs = (await b.ev(`${C}.problems()`)) ?? [];
    if (probs.length) why.push(`${probs.length} problems: ${probs.slice(0, 6).join(" | ")}`);
    // every side panel once (an activity such as Source Control loads its module when it is first shown)
    const panels = (await b.ev(`${C}.panels()`)) ?? [];
    // what each of the newer panels draws (its own root): an empty tab is a failure too
    const ROOT = { langs: ".sc-lang", packages: ".sc-pkgs", ai: ".m-ai" };
    for (const id of panels) {
      await b.ev(`${C}.openPanel(${JSON.stringify(id)})`); await sleep(2500);
      if (ROOT[id] && !(await b.ev(`!!document.querySelector(${JSON.stringify(ROOT[id])})`))) why.push(`panel ${id}: nothing drawn`);
    }
    // once (the first project): closing a dirty new file with each answer, and the preview's theme picker
    if (name === names[0]) why.push(...(await closeIssues()), ...(await themeIssues()), ...(await outlineIssues()), ...(await paletteIssues()), ...(await activityIssues()), ...(await consoleIssues()), ...(await importIssues()), ...(await packageIssues()));
    const errs = b.errs.slice(errsFrom).filter(Boolean);
    if (errs.length) why.push(`${errs.length} console errors: ${errs.slice(0, 4).join(" | ")}`);
    if (!why.length) console.log(`✔ ${route} (${files.length} code files, ${((performance.now() - t1) / 1000).toFixed(1)} s)`);
  }
  if (why.length) {
    failed.push(name);
    console.log(`✖ ${route}: ${why.join(" · ")}`);
    if (CI) console.log(`::error title=March Project ${route}::${why.join(" · ").replace(/\n/g, " ")}`);
  }
}
await b.close();
console.log(`${names.length - failed.length}/${names.length} projects pass in ${((performance.now() - t0) / 1000).toFixed(0)} s${failed.length ? `; failing: ${failed.join(" ")}` : ""}`);
process.exit(failed.length ? 1 : 0);

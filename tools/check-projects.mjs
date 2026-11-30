#!/usr/bin/env node
// Every March Project of the examples (their root ide.json's "projects/<name>" entries) opened in MarchIDE's layout
// "project" in a headless browser, on the built site (dist/) served with its CSP. A project passes when it opens, its
// app builds and is drawn in the preview without a run error, and, with every code file opened (each opened file is
// type checked), the Problems list is empty, and every side panel (Explorer, Search, Outline, Source Control and any
// other registered activity) opens without a console error or an uncaught exception. A fresh project must start with
// 0 problems, in the default arrangement: Explorer | Search | Outline at the left (19 %), the editors over Output |
// Problems | Terminal | Source Control in the middle (41 %, 75 / 25), the preview alone at the right (40 %).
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
  if (!same(left.n.tabs, ["explorer", "search", "outline"]) || left.n.active !== "explorer") out.push(`left group ${JSON.stringify(left.n)}`);
  if (!same(right.n.tabs, ["preview"])) out.push(`right group ${JSON.stringify(right.n)}`);
  const rows = mid.n.col;
  if (!rows || rows.length !== 2) out.push(`middle column should be editors over the output group: ${JSON.stringify(mid.n).slice(0, 200)}`);
  else {
    const [top, bottom] = rows;
    if (!near(top.w, 0.75) || !near(bottom.w, 0.25)) out.push(`middle heights ${top.w} / ${bottom.w} (want .75 / .25)`);
    if (!top.n.tabs?.length || !top.n.tabs.every((x) => x.startsWith("f:"))) out.push(`editor group ${JSON.stringify(top.n)}`);
    const want = ["output", "problems", "terminal", ...(scm ? ["act:scm"] : [])];
    if (!same(bottom.n.tabs, want) || bottom.n.active !== "output") out.push(`bottom group ${JSON.stringify(bottom.n)} (want ${want.join(", ")}, output in front)`);
  }
  return out;
}
const failed = [];
const t0 = performance.now();
for (const name of names) {
  const route = `/ide/projects/${name}`, t1 = performance.now(), why = [];
  // each project starts as a first visit: the arrangement the user saves is shared by every project (one layout for
  // the IDE), so the previous project's panel step must not decide what this one opens in
  await b.ev(`(() => { for (const k of Object.keys(localStorage)) if (k.startsWith("sc.march-project")) localStorage.removeItem(k) })()`);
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
    for (const id of panels) {
      await b.ev(`${C}.openPanel(${JSON.stringify(id)})`); await sleep(2500);
    }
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

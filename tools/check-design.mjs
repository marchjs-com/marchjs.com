#!/usr/bin/env node
// "Tasarım modu" of MarchIDE's layout "project", used as a person uses it: real mouse and keyboard input (CDP Input
// events, not synthetic DOM events) in a headless browser, on the built site (dist/), at a wide screen, a laptop
// screen and a narrow pane. For each width a fresh project (landing-product, or the ones named) goes through:
//   open      the toolbar's design button: the "Tasarım modu" tab is in front, the canvas draws the page
//   select    a click on an element of the page selects it (the selection box and Özellikler show it)
//   edit      a double click on a text edits it in place; typed text + Enter lands in src/main.tsx
//   add       a click on a palette card adds that component (next to the selection) to the file
//   drag      a palette card dragged onto the page and dropped there adds that component
//   delete    the dropped element, clicked and Delete pressed, leaves the file
//   undo      Ctrl+Z brings it back
//   exit      "Tasarımdan çık": the design tab is gone and the arrangement is exactly the one before
//   re-enter  the toolbar button again: the tab is back and a click selects; the button (toggle) leaves again
// No console error or uncaught exception may happen on the way.
//   node tools/check-design.mjs                    landing-product at 1600×900, 1280×800 and 900×800
//   node tools/check-design.mjs landing-saas       other projects
//   --base http://127.0.0.1:5185                   an already running site instead of dist/
// Browser: $BROWSER_PATH, else Edge / Chrome in the usual places (tools/lib/headless.mjs).
import { openHeadless, sleep, flag } from "./lib/headless.mjs";

const argv = process.argv.slice(2);
const base = flag(argv, "--base", null);
const names = argv.filter((a, i) => !a.startsWith("--") && argv[i - 1] !== "--base");
const PROJECTS = names.length ? names : ["landing-product"];
const SIZES = process.env.SIZES ? JSON.parse(process.env.SIZES) : [[1600, 900], [1280, 800], [900, 800]];
const MAIN = "/src/main.tsx";
const C = "globalThis.__marchProjectCheck";
const b = await openHeadless({ csp: !base, ...(base ? { base } : {}) });
const wait = async (expr, s) => { for (let k = 0; k < s * 4; k++) { if (await b.ev(expr)) return true; await sleep(250); } return false; };
const json = (x) => JSON.stringify(x);

// ------------------------------------------------------------------------------------------------- real input
const mouse = (type, x, y, o = {}) => b.send("Input.dispatchMouseEvent", { type, x, y, button: o.button ?? (type === "mouseMoved" && !o.down ? "none" : "left"), buttons: o.down || type === "mousePressed" ? 1 : 0, clickCount: o.clickCount ?? (type === "mouseMoved" ? 0 : 1), pointerType: "mouse" });
async function click(x, y, clickCount = 1) {
  await mouse("mouseMoved", x, y);
  for (let i = 1; i <= clickCount; i++) { await mouse("mousePressed", x, y, { clickCount: i }); await mouse("mouseReleased", x, y, { clickCount: i }); }
  await sleep(350);
}
async function drag(from, to) {
  await mouse("mouseMoved", from[0], from[1]);
  await mouse("mousePressed", from[0], from[1]);
  const steps = 14;
  for (let i = 1; i <= steps; i++) { await mouse("mouseMoved", from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps, { down: true }); await sleep(30); }
  await sleep(150);
  await mouse("mouseReleased", to[0], to[1]);
  await sleep(600);
}
const KEYS = { Enter: [13, "\r"], Delete: [46, ""], Escape: [27, ""], a: [65, "a"], z: [90, "z"] };
async function key(k, mods = 0) {
  const [code, text] = KEYS[k];
  const common = { key: k, code: k.length === 1 ? `Key${k.toUpperCase()}` : k, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code, modifiers: mods };
  await b.send("Input.dispatchKeyEvent", { type: mods || !text ? "rawKeyDown" : "keyDown", ...common, ...(mods || !text ? {} : { text }) });
  await b.send("Input.dispatchKeyEvent", { type: "keyUp", ...common });
  await sleep(300);
}
const CTRL = 2;

// ------------------------------------------------------------------------------------------------- the page
/** The center of an element of the IDE (a CSS selector, or an expression giving the element). */
const center = (el) => b.ev(`(() => { const e = ${el.startsWith("(") || el.startsWith("[...") ? el : `document.querySelector(${json(el)})`}; if (!e) return null; e.scrollIntoView?.({ block: "nearest" }); const r = e.getBoundingClientRect(); return r.width && r.height ? [r.x + r.width / 2, r.y + r.height / 2] : null })()`);
/** A page element in the design canvas, by a test run in the frame (`e`: the element); the point in IDE coordinates. */
const onPage = async (test, scroll = false) => { for (let k = 0; k < 12; k++) { const r = await onPage1(test, scroll); if (r && r !== "scrolled") return r; await sleep(r ? 600 : 250); } return null; };
const onPage1 = (test, scroll) => b.ev(`(() => {
  const f = document.querySelector(".pj-design-frame iframe"), v = document.querySelector(".m-dz-view"), d = f?.contentDocument;
  if (!d || !v) return null;
  const fr = f.getBoundingClientRect(), vr = v.getBoundingClientRect();
  for (const e of d.querySelectorAll("[data-m-src]")) {
    if (!(${test})) continue;
    const r = e.getBoundingClientRect(), x = fr.x + r.x + Math.min(r.width / 2, 24), y = fr.y + r.y + r.height / 2;
    if (r.width < 4 || r.height < 4) continue;
    // below or above the part of the page in view: scrolled to (a person scrolls to it too), looked at next round
    if (y < vr.top + 2 || y > vr.bottom - 2) { if (${scroll ? "true" : "false"}) { e.scrollIntoView({ block: "center", behavior: "instant" }); return "scrolled"; } continue; }
    if (x < vr.left + 2 || x > vr.right - 2 || y < vr.top + 2 || y > vr.bottom - 2) continue;
    if (d.elementFromPoint(x - fr.x, y - fr.y) !== e && !e.contains(d.elementFromPoint(x - fr.x, y - fr.y))) continue;
    return { at: [x, y], mark: e.getAttribute("data-m-src"), text: e.textContent.trim().slice(0, 40) };
  }
  return null })()`);
const designTab = () => b.ev(`[...document.querySelectorAll(".m-dock [role=tab]")].some((t) => /Tasarım modu/.test(t.textContent))`);
const toolbarButton = `[...document.querySelectorAll("button")].find((x) => /^Tasarım(dan çık| modu)/.test(x.getAttribute("aria-label") ?? ""))`;
const pressed = () => b.ev(`${toolbarButton}?.getAttribute("aria-pressed") === "true"`);
const selected = () => b.ev(`document.querySelector(".m-dzi-title")?.textContent?.trim() || null`);
const canvasReady = () => wait(`(() => { const d = document.querySelector(".pj-design-frame iframe")?.contentDocument; return !!document.querySelector(".m-dz-view") && !!d?.querySelector('[data-m-src^="src/main.tsx"]') })()`, 30);
/** A palette card by the component's March name (searched for first, as a person looks for it). */
async function card(name) {
  const box = await center(".m-dzp .m-search input, .m-dzp input");
  if (box) { await click(...box); await key("a", CTRL); await b.send("Input.insertText", { text: name }); await sleep(500); }
  return center(`[...document.querySelectorAll(".m-dzp-card")].find((x) => /\\(${name}\\)/.test(x.getAttribute("aria-label") ?? ""))`);
}
async function clearSearch() { const box = await center(".m-dzp .m-search input, .m-dzp input"); if (box) { await click(...box); await key("a", CTRL); await key("Delete"); } }

// ------------------------------------------------------------------------------------------------- one run
async function run(name, w, h) {
  const why = [], notes = [], t0 = performance.now(), step = (s) => (cur = s);
  let cur = "load";
  await b.send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await b.send("Page.navigate", { url: `${b.base}/` }); await sleep(1200);
  await b.ev(`(() => { for (const k of Object.keys(localStorage)) if (/^sc\\.(march-project|project\\.tabs|design)/.test(k)) localStorage.removeItem(k); return true })()`);
  const errsFrom = b.errs.length;
  await b.send("Page.navigate", { url: `${b.base}/?m-path=${encodeURIComponent(`/ide/projects/${name}`)}` });
  try {
    if (!(await wait(`${C}?.ready()`, 40))) throw new Error("the project did not open");
    await b.ev(`${C}.open(${json(MAIN)})`);
    if (!(await wait(`${C}.drawn() && !${C}.building()`, 60))) throw new Error("the app was not drawn");
    await sleep(800);
    const layoutBefore = await b.ev(`${C}.layout()`);

    step("open");
    const tb = await center(toolbarButton);
    if (!tb) throw new Error("no design button in the toolbar");
    await click(...tb);
    if (!(await canvasReady())) throw new Error("the canvas did not draw the page");
    if (!(await designTab())) why.push("open: no Tasarım modu tab");
    if (!(await pressed())) why.push("open: the toolbar button is not pressed");
    await sleep(600);

    step("select");
    const el = await onPage(`e.getAttribute("data-m-src").startsWith("src/main.tsx") && !e.matches("html, body, main, #app") && e.getBoundingClientRect().height < 200`);
    if (!el) throw new Error("no element of src/main.tsx on the canvas");
    await click(...el.at);
    if (!(await wait(`!!document.querySelector(".m-dz-box.is-sel.is-primary")`, 3)) || !(await selected())) why.push(`select: a click on ${el.mark} (${json(el.text)}) selected nothing`);

    step("edit");
    // a text written in the file (a Button's label): marked, short, no marked element inside it
    const txt = await onPage(`e.getAttribute("data-m-src").startsWith("src/main.tsx") && !e.querySelector("[data-m-src]") && /^[\\p{L} ]{3,30}$/u.test(e.textContent.trim())`);
    if (!txt) notes.push("edit skipped: no plain text written in src/main.tsx");
    else {
      await click(...txt.at, 2);
      if (!(await wait(`!!document.querySelector(".m-dz.is-editing")`, 3))) why.push(`edit: a double click on ${json(txt.text)} (${txt.mark}) did not start editing`);
      else {
        await key("a", CTRL); await b.send("Input.insertText", { text: "Tasarım denemesi" }); await key("Enter");
        if (!(await wait(`(${C}.text(${json(MAIN)}) ?? "").includes("Tasarım denemesi")`, 4))) why.push(`edit: the text typed over ${json(txt.text)} (${txt.mark}) did not reach ${MAIN} (line now: ${json((await b.ev(`${C}.text(${json(MAIN)})`))?.split("\n")[Number(txt.mark.split(":")[1]) - 1]?.trim().slice(0, 160))})`);
      }
    }

    step("add");
    const pick = await onPage(`e.getAttribute("data-m-src").startsWith("src/main.tsx") && e.getBoundingClientRect().height < 200`);
    if (pick) await click(...pick.at); else why.push("add: no element of src/main.tsx on the canvas after the edit");
    const badge = await card("Badge");
    if (!badge) why.push("add: no Badge card in the palette");
    else {
      await click(...badge);
      if (!(await wait(`/<Badge>Yeni<\\/Badge>/.test(${C}.text(${json(MAIN)}) ?? "")`, 4))) why.push("add: a click on the Badge card did not add <Badge>Yeni</Badge>");
    }

    step("drag");
    const chip = await card("Chip");
    // a place in the page's middle (the top may be under a sticky bar, where the dropped element could not be clicked)
    const target = (await onPage(`e.getAttribute("data-m-src").startsWith("src/main.tsx") && e.getBoundingClientRect().top > 160 && e.getBoundingClientRect().height > 20`))
      ?? (await onPage(`e.getAttribute("data-m-src").startsWith("src/main.tsx") && e.getBoundingClientRect().height > 20 && e.getBoundingClientRect().height < 300`));
    if (!chip || !target) why.push(`drag: ${chip ? "no place on the canvas to drop on" : "no Chip card in the palette"}`);
    else {
      await drag(chip, target.at);
      if (!(await wait(`/<Chip>Etiket<\\/Chip>/.test(${C}.text(${json(MAIN)}) ?? "")`, 4))) why.push(`drag: the Chip card dropped on ${target.mark} did not add <Chip>Etiket</Chip>`);
    }
    await clearSearch();

    step("delete");
    await sleep(1200);
    // the Chip (its text may be repeated inside it: a label that scrolls when it does not fit)
    const dropped = await onPage(`e.getAttribute("data-m-src").startsWith("src/main.tsx") && /^(Etiket)+$/.test(e.textContent.trim())`, true);
    // a drop selects what it added: used when the Chip cannot be clicked (under a sticky bar at the page top)
    const chipSelected = !dropped && /Chip/.test((await b.ev(`document.querySelector(".m-dzi-head")?.textContent ?? ""`)) ?? "");
    if (!dropped && !chipSelected) why.push(`delete: the dropped Chip is not on the canvas (in the file: ${json(((await b.ev(`${C}.text(${json(MAIN)})`)) ?? "").split("\n").map((l, i) => [i + 1, l]).filter(([, l]) => /<Chip>/.test(l)).map(([i, l]) => `${i}: ${l.trim().slice(0, 140)}`))}; on the page: ${await b.ev(`(() => { const d = document.querySelector(".pj-design-frame iframe").contentDocument; const e = [...d.querySelectorAll("*")].find((x) => x.textContent.trim() === "Etiket" && !x.children.length); return e ? JSON.stringify([e.outerHTML.slice(0, 120), e.getBoundingClientRect().toJSON(), getComputedStyle(e).visibility, e.closest("[data-m-src]")?.getAttribute("data-m-src")]) : "none" })()`)})`);
    else {
      if (dropped) await click(...dropped.at); else await b.ev(`document.querySelector(".m-dz-view")?.focus()`);
      await key("Delete");
      if (!(await wait(`!/<Chip>Etiket<\\/Chip>/.test(${C}.text(${json(MAIN)}) ?? "")`, 4))) why.push("delete: Delete did not remove the selected Chip");
      else {
        step("undo");
        await key("z", CTRL);
        if (!(await wait(`/<Chip>Etiket<\\/Chip>/.test(${C}.text(${json(MAIN)}) ?? "")`, 4))) why.push("undo: Ctrl+Z did not bring the Chip back");
      }
    }

    step("exit");
    const exit = await center(`[...document.querySelectorAll(".m-dzm-bar button")].find((x) => /Tasarımdan çık/.test(x.textContent + (x.getAttribute("aria-label") ?? "")))`);
    if (!exit) why.push("exit: no Tasarımdan çık button");
    else {
      await click(...exit); await sleep(800);
      if (await designTab()) why.push("exit: the Tasarım modu tab is still there");
      if (await pressed()) why.push("exit: the toolbar button is still pressed");
      const after = await b.ev(`${C}.layout()`);
      if (json(after) !== json(layoutBefore)) why.push(`exit: the arrangement is not the one before (${json(after).slice(0, 160)} vs ${json(layoutBefore).slice(0, 160)})`);
    }

    step("re-enter");
    await click(...(await center(toolbarButton)));
    if (!(await canvasReady())) why.push("re-enter: the canvas did not draw the page");
    else {
      if (!(await designTab())) why.push("re-enter: no Tasarım modu tab");
      await sleep(600);
      const again = await onPage(`e.getAttribute("data-m-src").startsWith("src/main.tsx") && e.getBoundingClientRect().height < 200`);
      if (again) { await click(...again.at); if (!(await wait(`!!document.querySelector(".m-dz-box.is-sel.is-primary")`, 3))) why.push("re-enter: a click selected nothing"); }
      await click(...(await center(toolbarButton))); await sleep(800);
      if (await designTab()) why.push("re-enter: leaving with the toolbar button left the tab");
    }
  } catch (e) { why.push(`${cur}: ${e.message}`); }
  const errs = b.errs.slice(errsFrom).filter(Boolean);
  if (errs.length) why.push(`${errs.length} console errors: ${errs.slice(0, 4).join(" | ")}`);
  const label = `${name} ${w}×${h}`;
  if (why.length) console.log(`✖ ${label}: ${why.join(" · ")}`);
  else console.log(`✔ ${label}: open, select, edit, add, drag, delete, undo, exit, re-enter (${((performance.now() - t0) / 1000).toFixed(1)} s)${notes.length ? `; ${notes.join("; ")}` : ""}`);
  return !why.length;
}

let failed = 0;
for (const name of PROJECTS) for (const [w, h] of SIZES) if (!(await run(name, w, h))) failed++;
await b.close();
process.exit(failed ? 1 : 0);

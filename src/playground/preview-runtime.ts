// The playground's preview runtime (playground/preview.js, the script of the preview frame playground/preview.html:
// preview-frame.ts): March and its components (from the CDN, the frame's own), and `run(code, el)`, which runs the code
// the playground builds and renders its default export into the frame's root. The bundle's `import … from "march/…"`
// lines are turned into this runtime's own modules; the module is imported from a blob: URL (the showcase's CSP allows
// script-src blob: — the showcase is served from its own domain, with no sessions).
import * as core from "march";
import { removeMessages } from "march/i18n";
import * as ui from "march/ui";
import * as icons from "march/icons";
import * as theme from "march/theme";
import * as motion from "march/motion";
import * as props from "march/props";
const { withParts, mProps, registerMProp } = props;
import { packIcon } from "march/icons/packs";
// layers opened by the preview's code (dialogs, drawers, menus) find the scope around it (OverlayScope's lookup); a
// component drawn open (a bare <Dialog open>) gets that scope as its context: it opens in the preview, not on the page
import { OverlayScopeContext } from "march/ui";
import * as testing from "march/testing";
// the network speed of MarchIDE's preview (NetworkThrottle, its state shared with the page): the code's dynamic imports
// and this March's lazy chunks wait as on the chosen network; fetch / XHR are slowed by the page's wrapper (its scope is
// this code's stack: blob: modules and this runtime)
import { throttledImport, throttledLoad, throttleBypass } from "march/components/composite/network-throttle";
import { setLoadRunner } from "march/lazy";
setLoadRunner((fn, info) => throttledLoad(fn, info));

// the playground's helpers for a quick try (import { instrument, run } from "march/playground"): debug a piece of
// code in the preview with your own Debugger. `instrument` writes the debugger's calls in (the page's TypeScript worker,
// given by setHost), `run` runs the files it gave, each as a module (blob: URL, no eval), in order:
//   const r = await instrument({ "app.ts": $code }); session.begin(r.metas); await run(r.files)
type Instrumented = { files: Record<string, string>; metas: unknown[] };
let host: { instrument?: (files: Record<string, string>) => Promise<Instrumented> } = {};
/** What the page lends the preview: the instrumenter (its TypeScript service's). */
export function setHost(next: typeof host): void { host = next; }
const playground = {
  /** The files with the debugger's calls written in: `{ files, metas }` (metas go to `session.begin`). */
  instrument(files: Record<string, string>): Promise<Instrumented> {
    if (!host.instrument) return Promise.reject(new Error("instrument: the playground's TypeScript is not ready"));
    return host.instrument(files);
  },
  /** Run the files (instrumented or not) as modules, one after the other; an error is written to the console and stops the rest. */
  async run(files: Record<string, string>): Promise<void> {
    for (const [path, code] of Object.entries(files)) {
      await loadPacks(code);
      const url = URL.createObjectURL(new Blob([link(code)], { type: "text/javascript" }));
      try { await import(/* @vite-ignore */ url); }
      catch (e) { console.error(`${path}: ${(e as Error)?.message ?? e}`); return; }
      finally { URL.revokeObjectURL(url); }
    }
  },
};
// ---- the reactivity inspector (MarchIDE's Tepki tab): the code's signals (named by the IDE's build: "count@App.tsx:4"),
// its effects and computeds, and the preview's DOM updates, counted. The code's `march` is March with signal, effect and
// computed wrapped to count (the core is not touched: nothing of this is in an app).
export interface Probe { id: number; kind: "signal" | "computed" | "effect"; name: string; at: { line: number; column: number } | null; count: number; value?: unknown; last: number }
const probes = new Map<number, Probe>();
let probeSeq = 0, probeCb: ((p: Probe[], dom: [string, number][]) => void) | null = null, probeQueued = false;
const domCounts = new Map<string, number>();
const notifyProbes = (): void => {
  if (!probeCb || probeQueued) return;
  probeQueued = true;
  setTimeout(() => { probeQueued = false; probeCb?.([...probes.values()].map((p) => ({ ...p })), [...domCounts].sort((a, b) => b[1] - a[1])); }, 60); // the tab at most ~16 times a second
};
/** Where in the code (its blob module) a signal, an effect or a computed was made: the bundle's line and column. */
const madeAt = (): { line: number; column: number } | null => {
  const l = (new Error().stack ?? "").split("\n").find((x) => /blob:/.test(x));
  const m = l ? /:(\d+):(\d+)\)?\s*$/.exec(l) : null;
  return m ? { line: Number(m[1]), column: Number(m[2]) - 1 } : null;
};
/** A probe leaves the list with what owns it (a component drawn again makes new signals). */
const leave = (p: Probe): void => { if (core.getOwner()) core.onCleanup(() => { probes.delete(p.id); probeSignals.delete(p.id); notifyProbes(); }); };
/** The named signals (a component's `let $x`) by probe id: the Data tab sets one of them in the running preview. */
const probeSignals = new Map<number, { set(x: unknown): unknown }>();
/** Set a component's state (a named signal, by its probe's id) in the running preview; false when it is gone. */
export function setProbe(id: number, value: unknown): boolean { const s = probeSignals.get(id); if (!s) return false; s.set(value); return true; }
const traced = {
  ...core,
  signal: <T,>(v: T, o?: { name?: string }) => {
    const s = core.signal(v, o as never) as ReturnType<typeof core.signal<T>>;
    if (!o?.name || !probeCb) return s;
    const p: Probe = { id: ++probeSeq, kind: "signal", name: o.name, at: null, count: 0, value: v, last: 0 };
    probes.set(p.id, p);
    probeSignals.set(p.id, s as { set(x: unknown): unknown });
    leave(p);
    const set = s.set;
    (s as { set: (x: T) => T }).set = (x: T) => { const r = set(x); p.count++; p.value = s.peek(); p.last = performance.now(); notifyProbes(); return r; };
    notifyProbes();
    return s;
  },
  effect: (fn: () => void) => {
    if (!probeCb || !/blob:/.test(new Error().stack ?? "")) return core.effect(fn);
    const p: Probe = { id: ++probeSeq, kind: "effect", name: "effect", at: madeAt(), count: 0, last: 0 };
    probes.set(p.id, p);
    leave(p);
    return core.effect(() => { p.count++; p.last = performance.now(); notifyProbes(); fn(); });
  },
  computed: <T,>(fn: (prev: T | undefined) => T, o?: object) => {
    if (!probeCb || !/blob:/.test(new Error().stack ?? "")) return core.computed(fn, o as never);
    const p: Probe = { id: ++probeSeq, kind: "computed", name: "computed", at: madeAt(), count: 0, last: 0 };
    probes.set(p.id, p);
    leave(p);
    return core.computed((prev: T | undefined) => { p.count++; p.last = performance.now(); const v = fn(prev); p.value = v; notifyProbes(); return v; }, o as never);
  },
};
let domWatch: MutationObserver | null = null;
/** Starts counting: `cb` gets the probes and the DOM updates per written place ("App.tsx:12"), at most ~16 times a second. */
export function onProbes(cb: (p: Probe[], dom: [string, number][]) => void, root: Element): void {
  probeCb = cb;
  domWatch?.disconnect();
  domWatch = new MutationObserver((list) => {
    for (const m of list) {
      const el = (m.target instanceof Element ? m.target : m.target.parentElement)?.closest?.("[data-m-src]");
      const key = el?.getAttribute("data-m-src");
      if (key) domCounts.set(key, (domCounts.get(key) ?? 0) + 1);
    }
    notifyProbes();
  });
  domWatch.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "value", "checked", "disabled", "aria-pressed", "aria-busy", "hidden"] });
}
/** The counters back to zero (the probes stay). */
export function resetProbes(): void { for (const p of probes.values()) p.count = 0; domCounts.clear(); notifyProbes(); }
/** A new run: its own signals and effects. */
const newRun = (): void => { probes.clear(); probeSignals.clear(); domCounts.clear(); };

// ---- the Tests tab: a test file's `test("…", fn)` cases run here, one after the other, each in a hidden box (its
// renderTest screens are disposed after it); `expect` is a small assertion set. "march/testing" is March's testing
// module with these added.
export interface TestResult { name: string; ok: boolean; ms: number; error?: { message: string; stack: string } }
type Case = { name: string; fn: () => unknown };
let cases: Case[] = [], screens: { dispose(): void }[] = [], testHost: HTMLElement | null = null;
const show = (v: unknown): string => { try { return typeof v === "string" ? JSON.stringify(v) : JSON.stringify(v) ?? String(v) } catch { return String(v) } };
const same = (a: unknown, b: unknown): boolean => { try { return JSON.stringify(a) === JSON.stringify(b) } catch { return a === b } };
/** `expect(value)`: toBe, toEqual, toBeTruthy, toBeFalsy, toContain, toBeGreaterThan, toThrow; `.not` turns each one. */
function expect(actual: unknown) {
  const make = (not: boolean) => {
    const check = (pass: boolean, what: string): void => { if (pass === not) throw new Error(`Beklenen: ${not ? "değil " : ""}${what} · gelen: ${show(actual)}`); };
    return {
      toBe: (x: unknown) => check(Object.is(actual, x), show(x)),
      toEqual: (x: unknown) => check(same(actual, x), show(x)),
      toBeTruthy: () => check(!!actual, "doğru (truthy)"),
      toBeFalsy: () => check(!actual, "yanlış (falsy)"),
      toContain: (x: unknown) => check(typeof actual === "string" ? actual.includes(String(x)) : Array.isArray(actual) && actual.some((y) => same(y, x)), `${show(x)} içeren`),
      toBeGreaterThan: (x: number) => check(typeof actual === "number" && actual > x, `${x}'den büyük`),
      toThrow: () => { let threw = false; try { (actual as () => unknown)(); } catch { threw = true; } check(threw, "hata atan bir işlev"); },
    };
  };
  return { ...make(false), not: make(true) };
}
// march/router in the preview: a test that makes a router replaces the preview's (one router at a time); the preview's
// own router object is put back after the tests (its <Router /> still shows that one)
type RouterMod = { _router?: { S: { router: { onPop?: () => void } | null } } };
let keptRouter: { onPop?: () => void } | null = null;
const testApi = {
  ...testing,
  test: (name: string, fn: () => unknown) => { cases.push({ name, fn }); },
  it: (name: string, fn: () => unknown) => { cases.push({ name, fn }); },
  expect,
  /** renderTest in the tests' hidden box; disposed after the test. */
  renderTest: (fn: () => unknown, o: testing.RenderTestOptions = {}) => {
    const box = document.createElement("div");
    testHost!.append(box);
    // the screen looks only in the test's box (the preview on the page has the same texts); the box is an overlay
    // scope, so the dialogs and toasts the test opens stay in it
    box.classList.add("m-overlay-scope");
    // the box is the scope's element given to what is drawn (as the preview's cells): a Dialog open from its first
    // draw opens in the box too, not on the page, where the screen would not find it
    const s = testing.renderTest(() => { core.provide(OverlayScopeContext, box); return fn(); }, { container: box, root: box, ...o });
    screens.push({ dispose: () => { s.dispose(); box.remove(); } });
    return s;
  },
};
/** Runs a test file's bundle: every case, in order; what each did. */
export async function runTests(code: string): Promise<TestResult[]> {
  await loadPacks(code);
  cases = [];
  testHost ??= Object.assign(document.body.appendChild(document.createElement("div")), { className: "sc-test-host" });
  testHost.setAttribute("aria-hidden", "true");
  testHost.style.setProperty("position", "fixed"); testHost.style.setProperty("inset-inline-start", "-10000px"); testHost.style.setProperty("inline-size", "800px");
  // a containing block for fixed descendants: a menu, popover or tooltip a test opens is placed against the host (off
  // screen) and clipped to it, not against the viewport, where it would flash on the page while the tests run
  testHost.style.setProperty("contain", "layout paint");
  const url = URL.createObjectURL(new Blob([link(code)], { type: "text/javascript" }));
  try { await import(/* @vite-ignore */ url); } finally { URL.revokeObjectURL(url); }
  const out: TestResult[] = [];
  // tests read the code's own texts: they run in its own language even while the preview shows another (lang.json),
  // then the preview's language comes back
  // (the chosen language's texts may sit in the code's own locale's dictionary: they are taken out meanwhile)
  const shown = core.locale.peek(), held = userTexts, kept: Record<string, string> = {};
  if (held) Object.assign(kept, removeMessages(held.code, held.keys));
  if (shown !== ownLocale) core.locale.set(ownLocale);
  keptRouter = (MODULES["march/router"] as RouterMod | undefined)?._router?.S.router ?? null;
  // while the tests run, the toasts they make go to a stack in the hidden host (the preview's stack is a fallback: it
  // shows none while this one is there)
  const toastBox = testHost.appendChild(document.createElement("div"));
  const stopToasts = core.render(() => core.h(ui.ToastHost as never, {}), toastBox);
  try {
    for (const c of cases) {
      const t0 = performance.now();
      // the toasts a test makes go when it ends (one stack serves the page: they would show on the preview)
      const before = new Set(ui.toast.list().map((x) => x.id));
      try { await c.fn(); out.push({ name: c.name, ok: true, ms: performance.now() - t0 }); }
      catch (e) { out.push({ name: c.name, ok: false, ms: performance.now() - t0, error: { message: String((e as Error)?.message ?? e), stack: String((e as Error)?.stack ?? "") } }); }
      finally {
        for (const s of screens) { try { s.dispose(); } catch { /* gone */ } }
        screens = [];
        for (const x of ui.toast.list()) if (!before.has(x.id)) ui.toast.dismiss(x.id);
      }
    }
  } finally {
    stopToasts(); toastBox.remove();
    const RS = (MODULES["march/router"] as RouterMod | undefined)?._router?.S;
    if (RS && keptRouter && RS.router !== keptRouter) { RS.router = keptRouter; keptRouter.onPop?.(); }
    keptRouter = null;
    if (held) core.messages(held.code, kept);
    if (shown !== ownLocale) core.locale.set(shown);
  }
  return out;
}

const MODULES: Record<string, unknown> = { "march": traced, "march/testing": testApi, "march/ui": ui, "march/icons": icons, "march/theme": theme, "march/motion": motion, "march/props": props, "march/playground": playground,
  // import("…") in the code (link() writes it so): through the network speed
  "__import": throttledImport };
// any other subpath of the components (march/actions…) is in the ui barrel too
(globalThis as Record<string, unknown>)["__marchPreview"] = new Proxy(MODULES, { get: (m, k: string) => m[k] ?? (k.startsWith("march/") ? ui : undefined) });

// an icon pack the code imports (march/icons/lucide…, also what icon="lucide:heart" compiles to): its icons from the
// gallery's JSON (icon-packs/<id>.json beside playground/, the same data the Icons page draws), loaded once before the
// code runs
type PackJson = { vb: string; sw?: number; fill?: boolean; icons: [name: string, exp: string, d: string[], flags?: number, eo?: number[]][] };
const packLoads = new Map<string, Promise<void>>();
// the components kept out of the ui barrel (meta.barrel === false: DataGrid, Scheduler…): the code imports them from
// march/components/<folder>; each is read on its first import, like an icon pack
const OWN_PARTS: Record<string, () => Promise<unknown>> = {
  "data-grid": () => import("march/components/data/data-grid"),
  "tree-view": () => import("march/components/data/tree-view"),
  "scheduler": () => import("march/components/data/scheduler"),
  "gantt": () => import("march/components/data/gantt"),
  "wizard": () => import("march/components/composite/wizard"),
  "context-menu": () => import("march/components/overlays/context-menu"),
  "consent-banner": () => import("march/components/composite/consent-banner"),
  "theme-editor": () => import("march/components/composite/theme-editor"),
  "flow-canvas": () => import("march/components/composite/flow-canvas"),
  "flow-controls": () => import("march/components/composite/flow-controls"),
  "flow-palette": () => import("march/components/composite/flow-palette"),
  "source-control": () => import("march/components/composite/source-control"),
};
// the managers (march/managers and each one's own path: viewport, consent, command, undo, storage…), each read on its first
// import, as an example imports only the ones it uses
const MANAGER_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/managers", () => import("march/managers")],
  ["march/managers/viewport", () => import("march/managers/viewport")],
  ["march/managers/consent", () => import("march/managers/consent")],
  ["march/managers/consent/ui", () => import("march/managers/consent/ui")],
  ["march/managers/command", () => import("march/managers/command")],
  ["march/managers/command/ui", () => import("march/managers/command/ui")],
  ["march/managers/channels", () => import("march/managers/channels")],
  ["march/managers/idle", () => import("march/managers/idle")],
  ["march/managers/sync", () => import("march/managers/sync")],
  ["march/managers/device", () => import("march/managers/device")],
  ["march/managers/location", () => import("march/managers/location")],
  ["march/managers/notification", () => import("march/managers/notification")],
  ["march/managers/permission", () => import("march/managers/permission")],
  ["march/managers/window", () => import("march/managers/window")],
  ["march/managers/scroll", () => import("march/managers/scroll")],
  ["march/managers/session", () => import("march/managers/session")],
  ["march/managers/presence", () => import("march/managers/presence")],
  ["march/managers/clipboard", () => import("march/managers/clipboard")],
  ["march/managers/undo", () => import("march/managers/undo")],
  ["march/managers/undo/history", () => import("march/managers/undo/history")],
  ["march/managers/dirty", () => import("march/managers/dirty")],
  ["march/managers/storage", () => import("march/managers/storage")],
  ["march/managers/cache", () => import("march/managers/cache")],
  ["march/managers/config", () => import("march/managers/config")],
  ["march/managers/flags", () => import("march/managers/flags")],
  ["march/managers/log", () => import("march/managers/log")],
  ["march/managers/perf", () => import("march/managers/perf")],
  ["march/managers/rate", () => import("march/managers/rate")],
  ["march/managers/layer", () => import("march/managers/layer")],
  ["march/managers/focus", () => import("march/managers/focus")],
  ["march/managers/hotkey", () => import("march/managers/hotkey")],
  ["march/managers/announcer", () => import("march/managers/announcer")],
  ["march/managers/accessibility", () => import("march/managers/accessibility")],
  ["march/managers/accessibility/ui", () => import("march/managers/accessibility/ui")],
  ["march/managers/shortcut-hint", () => import("march/managers/shortcut-hint")],
  ["march/managers/shortcut-hint/ui", () => import("march/managers/shortcut-hint/ui")],
];
// the service subpaths (typed channels, the network layer and its mock, errors, SEO, forms, base), each read on its
// first import
const SERVICE_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/channel", () => import("march/channel")],
  ["march/net", () => import("march/net")],
  // march/git: the browser git engine (SourceControl, the examples' own repositories)
  ["march/fs", () => import("march/fs")],
  ["march/git", () => import("march/git")],
  ["march/net/mock", () => import("march/net/mock")],
  ["march/errors", () => import("march/errors")],
  ["march/seo", () => import("march/seo")],
  ["march/forms", () => import("march/forms")],
  ["march/base", () => import("march/base")],
  ["march/lazy", () => import("march/lazy")],
  ["march/sw", () => import("march/sw")],
];
// the input mask subpaths, each read on its first import
const MASK_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/mask", () => import("march/mask")],
  ["march/mask/presets", () => import("march/mask/presets")],
  ["march/mask/validators", () => import("march/mask/validators")],
  ["march/behaviors/mask", () => import("march/behaviors/mask")],
];
// the photo family (march/photo, outside the ui barrel) and its image engine: march/image, its looks, samples and each op
// (march/image/ops/<name>), each read on its first import, so an ImageEditor or a samplePhotoUrl is never undefined
const IMAGE_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/photo", () => import("march/photo")],
  // the layered photo editor (its own entry) and its document core, transforms and PSD reader / writer
  ["march/photo-editor", () => import("march/photo-editor")],
  ["march/image/doc", () => import("march/image/doc")],
  ["march/image/doc/transform", () => import("march/image/doc/transform")],
  ["march/image/psd", () => import("march/image/psd")],
  ["march/image", () => import("march/image")],
  ["march/image/looks", () => import("march/image/looks")],
  ["march/image/samples", () => import("march/image/samples")],
  ["march/image/ops", () => import("march/image/ops")],
  ["march/image/ops/auto-tone", () => import("march/image/ops/auto-tone")],
  ["march/image/ops/auto-white-balance", () => import("march/image/ops/auto-white-balance")],
  ["march/image/ops/blacks", () => import("march/image/ops/blacks")],
  ["march/image/ops/brightness", () => import("march/image/ops/brightness")],
  ["march/image/ops/bw", () => import("march/image/ops/bw")],
  ["march/image/ops/clarity", () => import("march/image/ops/clarity")],
  ["march/image/ops/color-balance", () => import("march/image/ops/color-balance")],
  ["march/image/ops/contrast", () => import("march/image/ops/contrast")],
  ["march/image/ops/crop", () => import("march/image/ops/crop")],
  ["march/image/ops/curves", () => import("march/image/ops/curves")],
  ["march/image/ops/dehaze", () => import("march/image/ops/dehaze")],
  ["march/image/ops/duotone", () => import("march/image/ops/duotone")],
  ["march/image/ops/exposure", () => import("march/image/ops/exposure")],
  ["march/image/ops/flip", () => import("march/image/ops/flip")],
  ["march/image/ops/gradient-map", () => import("march/image/ops/gradient-map")],
  ["march/image/ops/grain", () => import("march/image/ops/grain")],
  ["march/image/ops/highlights", () => import("march/image/ops/highlights")],
  ["march/image/ops/hsl", () => import("march/image/ops/hsl")],
  ["march/image/ops/hue", () => import("march/image/ops/hue")],
  ["march/image/ops/invert", () => import("march/image/ops/invert")],
  ["march/image/ops/levels", () => import("march/image/ops/levels")],
  ["march/image/ops/lut", () => import("march/image/ops/lut")],
  ["march/image/ops/pad", () => import("march/image/ops/pad")],
  ["march/image/ops/perspective", () => import("march/image/ops/perspective")],
  ["march/image/ops/posterize", () => import("march/image/ops/posterize")],
  ["march/image/ops/resize", () => import("march/image/ops/resize")],
  ["march/image/ops/rotate", () => import("march/image/ops/rotate")],
  ["march/image/ops/saturation", () => import("march/image/ops/saturation")],
  ["march/image/ops/seam-carve", () => import("march/image/ops/seam-carve")],
  ["march/image/ops/shadows", () => import("march/image/ops/shadows")],
  ["march/image/ops/split-tone", () => import("march/image/ops/split-tone")],
  ["march/image/ops/straighten", () => import("march/image/ops/straighten")],
  ["march/image/ops/temperature", () => import("march/image/ops/temperature")],
  ["march/image/ops/texture", () => import("march/image/ops/texture")],
  ["march/image/ops/threshold", () => import("march/image/ops/threshold")],
  ["march/image/ops/tint", () => import("march/image/ops/tint")],
  ["march/image/ops/vibrance", () => import("march/image/ops/vibrance")],
  ["march/image/ops/vignette", () => import("march/image/ops/vignette")],
  ["march/image/ops/whites", () => import("march/image/ops/whites")],
];
// the player components (march/player), the player family's engine (march/av and its parts), captions (march/captions and each format) and AudioManager: outside
// the ui barrel, each read on its first import
const PLAYER_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/player", () => import("march/player")],
  ["march/av", () => import("march/av")],
  ["march/av/playback", () => import("march/av/playback")],
  ["march/av/palette", () => import("march/av/palette")],
  ["march/av/sync", () => import("march/av/sync")],
  ["march/av/pitch", () => import("march/av/pitch")],
  ["march/av/podcast", () => import("march/av/podcast")],
  ["march/captions", () => import("march/captions")],
  ["march/captions/srt", () => import("march/captions/srt")],
  ["march/captions/vtt", () => import("march/captions/vtt")],
  ["march/captions/lrc", () => import("march/captions/lrc")],
  ["march/captions/ass", () => import("march/captions/ass")],
  ["march/captions/ttml", () => import("march/captions/ttml")],
  ["march/captions/sbv", () => import("march/captions/sbv")],
  ["march/captions/sami", () => import("march/captions/sami")],
  ["march/captions/microdvd", () => import("march/captions/microdvd")],
  ["march/captions/scc", () => import("march/captions/scc")],
  ["march/captions/whisper", () => import("march/captions/whisper")],
  ["march/captions/lyrics-json", () => import("march/captions/lyrics-json")],
  ["march/captions/tags", () => import("march/captions/tags")],
  ["march/captions/playlist", () => import("march/captions/playlist")],
  ["march/captions/cue-sheet", () => import("march/captions/cue-sheet")],
  ["march/managers/audio", () => import("march/managers/audio")],
];
// the studio components (march/studio) and their engines: video filters (march/vfx, each filter and transition its own
// module), audio effects (march/afx, each effect its own module), media out: outside the ui barrel, each read on its
// first import, so an example loads only the filters and effects it uses
// the video components (march/video: streaming players and browse screens) and each component's own entry: outside the
// ui barrel, read on their first import
const VIDEO_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/video", () => import("march/video")],
  ["march/components/video/stream-player", () => import("march/components/video/stream-player")],
  ["march/components/video/theater-player", () => import("march/components/video/theater-player")],
  ["march/components/video/course-player", () => import("march/components/video/course-player")],
  ["march/components/video/live-player", () => import("march/components/video/live-player")],
  ["march/components/video/reels-feed", () => import("march/components/video/reels-feed")],
  ["march/components/video/compare-video", () => import("march/components/video/compare-video")],
  ["march/components/video/video-360", () => import("march/components/video/video-360")],
  ["march/components/video/skip-button", () => import("march/components/video/skip-button")],
  ["march/components/video/up-next", () => import("march/components/video/up-next")],
  ["march/components/video/still-watching", () => import("march/components/video/still-watching")],
  ["march/components/video/resume-prompt", () => import("march/components/video/resume-prompt")],
  ["march/components/video/buffering-veil", () => import("march/components/video/buffering-veil")],
  ["march/components/video/episode-list", () => import("march/components/video/episode-list")],
  ["march/components/video/track-panel", () => import("march/components/video/track-panel")],
  ["march/components/video/quality-menu", () => import("march/components/video/quality-menu")],
  ["march/components/video/cast-button", () => import("march/components/video/cast-button")],
  ["march/components/video/age-badge", () => import("march/components/video/age-badge")],
  ["march/components/video/billboard", () => import("march/components/video/billboard")],
  ["march/components/video/title-card", () => import("march/components/video/title-card")],
  ["march/components/video/title-row", () => import("march/components/video/title-row")],
  ["march/components/video/title-detail", () => import("march/components/video/title-detail")],
  ["march/components/video/profile-picker", () => import("march/components/video/profile-picker")],
  ["march/components/video/title-search", () => import("march/components/video/title-search")],
  // professional editing: the pro editor and its parts (each its own entry) and the march/video/pro engine modules
  // the examples import
  ["march/components/video/pro-video-editor", () => import("march/components/video/pro-video-editor")],
  ["march/components/video/media-bins", () => import("march/components/video/media-bins")],
  ["march/components/video/video-monitor", () => import("march/components/video/video-monitor")],
  ["march/components/video/trim-monitor", () => import("march/components/video/trim-monitor")],
  ["march/components/video/time-remap-editor", () => import("march/components/video/time-remap-editor")],
  ["march/video/pro/edit", () => import("march/video/pro/edit")],
  ["march/video/pro/remap", () => import("march/video/pro/remap")],
  ["march/video/pro/bins", () => import("march/video/pro/bins")],
  ["march/video/pro/timecode", () => import("march/video/pro/timecode")],
  ["march/video/pro/ops", () => import("march/video/pro/ops")],
  ["march/video/pro/color/grade", () => import("march/video/pro/color/grade")],
];
// the media library family (march/library, outside the ui barrel): its barrel, each component's own entry, and the
// engines the examples import (the library and storage, embeds, share sizes, the media tools, uploads, offline)
const LIBRARY_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/library", () => import("march/library")],
  ["march/components/library/media-library", () => import("march/components/library/media-library")],
  ["march/components/library/share-outputs", () => import("march/components/library/share-outputs")],
  ["march/components/library/upload-queue", () => import("march/components/library/upload-queue")],
  ["march/components/library/safe-embed", () => import("march/components/library/safe-embed")],
  ["march/components/library/media-inspector", () => import("march/components/library/media-inspector")],
  ["march/components/library/codec-support", () => import("march/components/library/codec-support")],
  ["march/components/library/size-target", () => import("march/components/library/size-target")],
  ["march/components/library/quality-compare", () => import("march/components/library/quality-compare")],
  ["march/components/library/flash-report", () => import("march/components/library/flash-report")],
  ["march/components/library/offline-button", () => import("march/components/library/offline-button")],
  ["march/components/library/download-queue", () => import("march/components/library/download-queue")],
  ["march/media-lib", () => import("march/media-lib")],
  ["march/media-lib/storage", () => import("march/media-lib/storage")],
  ["march/media-lib/embed", () => import("march/media-lib/embed")],
  ["march/media-lib/share", () => import("march/media-lib/share")],
  ["march/media-tools/codecs", () => import("march/media-tools/codecs")],
  ["march/media-tools/compress", () => import("march/media-tools/compress")],
  ["march/media-tools/quality", () => import("march/media-tools/quality")],
  ["march/media-tools/flash", () => import("march/media-tools/flash")],
  ["march/media-tools/stats", () => import("march/media-tools/stats")],
  ["march/managers/upload", () => import("march/managers/upload")],
  ["march/managers/offline", () => import("march/managers/offline")],
  ["march/managers/offline/simulate", () => import("march/managers/offline/simulate")],
];
// the office family (march/office, outside the ui barrel): its barrel, each component's own entry, and the engines the
// examples import (the collaboration core, the spreadsheet engine, the diff engine)
const OFFICE_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/office", () => import("march/office")],
  ["march/components/office/spreadsheet", () => import("march/components/office/spreadsheet")],
  ["march/components/office/block-notes", () => import("march/components/office/block-notes")],
  ["march/components/office/diff-viewer", () => import("march/components/office/diff-viewer")],
  ["march/components/office/merge-resolver", () => import("march/components/office/merge-resolver")],
  ["march/collab", () => import("march/collab")],
  ["march/sheet", () => import("march/sheet")],
  ["march/diff", () => import("march/diff")],
];
// the capture components (march/capture: camera, screen recording, broadcast studio) with their engine entries and
// each component's own entry: outside the ui barrel, read on their first import
const CAPTURE_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/capture", () => import("march/capture")],
  ["march/capture/core", () => import("march/capture/core")],
  ["march/capture/record", () => import("march/capture/record")],
  ["march/capture/compose", () => import("march/capture/compose")],
  ["march/capture/peer", () => import("march/capture/peer")],
  ["march/capture/demo", () => import("march/capture/demo")],
  ["march/capture/filters", () => import("march/capture/filters")],
  ["march/components/capture/camera", () => import("march/components/capture/camera")],
  ["march/components/capture/story-camera", () => import("march/components/capture/story-camera")],
  ["march/components/capture/photo-booth", () => import("march/components/capture/photo-booth")],
  ["march/components/capture/screen-recorder", () => import("march/components/capture/screen-recorder")],
  ["march/components/capture/broadcast-studio", () => import("march/components/capture/broadcast-studio")],
  ["march/components/capture/teleprompter", () => import("march/components/capture/teleprompter")],
  ["march/components/capture/capture-button", () => import("march/components/capture/capture-button")],
  ["march/components/capture/countdown-overlay", () => import("march/components/capture/countdown-overlay")],
  ["march/components/capture/focus-reticle", () => import("march/components/capture/focus-reticle")],
  ["march/components/capture/level-indicator", () => import("march/components/capture/level-indicator")],
  ["march/components/capture/mode-dial", () => import("march/components/capture/mode-dial")],
  ["march/components/capture/viewfinder-grid", () => import("march/components/capture/viewfinder-grid")],
  ["march/components/capture/zoom-control", () => import("march/components/capture/zoom-control")],
];
// the location and time components (march/location, march/time: maps, seat and region pickers, address search;
// timers, booking grids, time zones, recurrence) and each component's own entry: outside the ui barrel, read on their first import
const LOCATION_TIME_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/location", () => import("march/location")],
  ["march/time", () => import("march/time")],
  ["march/components/location/map-view", () => import("march/components/location/map-view")],
  ["march/components/location/seat-picker", () => import("march/components/location/seat-picker")],
  ["march/components/location/tr-region-picker", () => import("march/components/location/tr-region-picker")],
  ["march/components/location/address-autocomplete", () => import("march/components/location/address-autocomplete")],
  ["march/components/time/countdown", () => import("march/components/time/countdown")],
  ["march/components/time/stage-timer", () => import("march/components/time/stage-timer")],
  ["march/components/time/pomodoro", () => import("march/components/time/pomodoro")],
  ["march/components/time/time-tracker", () => import("march/components/time/time-tracker")],
  ["march/components/time/availability-grid", () => import("march/components/time/availability-grid")],
  ["march/components/time/free-slot-finder", () => import("march/components/time/free-slot-finder")],
  ["march/components/time/time-zone-converter", () => import("march/components/time/time-zone-converter")],
  ["march/components/time/recurrence-editor", () => import("march/components/time/recurrence-editor")],
  ["march/components/time/month-picker", () => import("march/components/time/month-picker")],
  ["march/components/time/week-picker", () => import("march/components/time/week-picker")],
  ["march/components/time/time-zone-picker", () => import("march/components/time/time-zone-picker")],
  ["march/components/time/relative-time", () => import("march/components/time/relative-time")],
];
// the app family (march/app: offline band, error page, update prompt, usage meter, the AI assistant's chat, prompt editor,
// ghost text and approvals, the accessibility panel, unit pickers) and each component's own entry: outside the ui barrel
const APP_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/app", () => import("march/app")],
  ["march/components/app/accessibility-panel", () => import("march/components/app/accessibility-panel")],
  ["march/components/app/action-approval", () => import("march/components/app/action-approval")],
  ["march/components/app/ai-chat", () => import("march/components/app/ai-chat")],
  ["march/components/app/error-page", () => import("march/components/app/error-page")],
  ["march/components/app/ghost-text", () => import("march/components/app/ghost-text")],
  ["march/components/app/offline-band", () => import("march/components/app/offline-band")],
  ["march/components/app/prompt-editor", () => import("march/components/app/prompt-editor")],
  ["march/components/app/unit-picker", () => import("march/components/app/unit-picker")],
  ["march/components/app/update-prompt", () => import("march/components/app/update-prompt")],
  ["march/components/app/usage-meter", () => import("march/components/app/usage-meter")],
];
// the entry and touch family (march/entry: tags, mentions, emoji, the calculator field, palettes; BulkEditTable on
// DataGrid; march/touch: swipe actions, one-handed mode, gesture hints; the haptic behavior) and each component's own
// entry: outside the ui barrel, read on their first import
const ENTRY_TOUCH_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/entry", () => import("march/entry")],
  ["march/touch", () => import("march/touch")],
  ["march/behaviors/haptic", () => import("march/behaviors/haptic")],
  ["march/components/entry/tag-input", () => import("march/components/entry/tag-input")],
  ["march/components/entry/mention-input", () => import("march/components/entry/mention-input")],
  ["march/components/entry/emoji-picker", () => import("march/components/entry/emoji-picker")],
  ["march/components/entry/calc-input", () => import("march/components/entry/calc-input")],
  ["march/components/entry/palette-builder", () => import("march/components/entry/palette-builder")],
  ["march/components/entry/bulk-edit-table", () => import("march/components/entry/bulk-edit-table")],
  ["march/components/touch/swipe-actions", () => import("march/components/touch/swipe-actions")],
  ["march/components/touch/one-handed", () => import("march/components/touch/one-handed")],
  ["march/components/touch/gesture-hint", () => import("march/components/touch/gesture-hint")],
  ["march/components/entry/transfer-list", () => import("march/components/entry/transfer-list")],
  ["march/components/entry/cascader", () => import("march/components/entry/cascader")],
  ["march/components/entry/tree-select", () => import("march/components/entry/tree-select")],
  ["march/components/entry/inline-edit", () => import("march/components/entry/inline-edit")],
  ["march/components/entry/shortcut-recorder", () => import("march/components/entry/shortcut-recorder")],
  ["march/components/entry/char-counter", () => import("march/components/entry/char-counter")],
  ["march/components/entry/autosave-indicator", () => import("march/components/entry/autosave-indicator")],
  ["march/components/entry/field-repeater", () => import("march/components/entry/field-repeater")],
];
// the text family (march/text: kinetic type, text on a path, hand-drawn marks, footnotes, glossary tips, spoilers,
// translations, link previews, consent-gated embeds, code walkthroughs, terminal demos) and each component's own entry
const TEXT_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/text", () => import("march/text")],
  ["march/components/text/kinetic-text", () => import("march/components/text/kinetic-text")],
  ["march/components/text/text-on-path", () => import("march/components/text/text-on-path")],
  ["march/components/text/hand-mark", () => import("march/components/text/hand-mark")],
  ["march/components/text/footnote", () => import("march/components/text/footnote")],
  ["march/components/text/glossary-term", () => import("march/components/text/glossary-term")],
  ["march/components/text/spoiler", () => import("march/components/text/spoiler")],
  ["march/components/text/translated-text", () => import("march/components/text/translated-text")],
  ["march/components/text/link-preview", () => import("march/components/text/link-preview")],
  ["march/components/text/consent-embed", () => import("march/components/text/consent-embed")],
  ["march/components/text/code-walkthrough", () => import("march/components/text/code-walkthrough")],
  ["march/components/text/terminal-demo", () => import("march/components/text/terminal-demo")],
];
// the workspace family (march/workspace: bulk action bar, filter chips, A–Z rail, grouped lists, search results, speed
// dial, org chart, mind map, dependency and family trees, import wizard, export dialog, bento grid), each component's
// own entry, and the behaviors it pairs with (march/behaviors/sortable, march/behaviors/lasso)
const WORKSPACE_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/workspace", () => import("march/workspace")],
  ["march/components/workspace/bulk-action-bar", () => import("march/components/workspace/bulk-action-bar")],
  ["march/components/workspace/filter-chip-bar", () => import("march/components/workspace/filter-chip-bar")],
  ["march/components/workspace/index-rail", () => import("march/components/workspace/index-rail")],
  ["march/components/workspace/grouped-list", () => import("march/components/workspace/grouped-list")],
  ["march/components/workspace/search-results", () => import("march/components/workspace/search-results")],
  ["march/components/workspace/speed-dial", () => import("march/components/workspace/speed-dial")],
  ["march/components/workspace/org-chart", () => import("march/components/workspace/org-chart")],
  ["march/components/workspace/mind-map", () => import("march/components/workspace/mind-map")],
  ["march/components/workspace/dependency-tree", () => import("march/components/workspace/dependency-tree")],
  ["march/components/workspace/family-tree", () => import("march/components/workspace/family-tree")],
  ["march/components/workspace/import-wizard", () => import("march/components/workspace/import-wizard")],
  ["march/components/workspace/export-dialog", () => import("march/components/workspace/export-dialog")],
  ["march/components/workspace/bento-grid", () => import("march/components/workspace/bento-grid")],
  ["march/behaviors/sortable", () => import("march/behaviors/sortable")],
  ["march/behaviors/lasso", () => import("march/behaviors/lasso")],
];
// the files / device / animation family (march/files: explorer, previews, drop zone, print, share; march/device:
// sensors, wake lock, fullscreen, PiP, install; march/animation: animated icons and drawings) and each component's
// own entry (ImageHotspots in march/photo, WorldClock in march/time): outside the ui barrel
const FILES_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/files", () => import("march/files")],
  ["march/device", () => import("march/device")],
  ["march/animation", () => import("march/animation")],
  ["march/components/files/file-explorer", () => import("march/components/files/file-explorer")],
  ["march/components/files/file-preview", () => import("march/components/files/file-preview")],
  ["march/components/files/zip-viewer", () => import("march/components/files/zip-viewer")],
  ["march/components/files/drop-zone", () => import("march/components/files/drop-zone")],
  ["march/components/files/print-preview", () => import("march/components/files/print-preview")],
  ["march/components/files/share-sheet", () => import("march/components/files/share-sheet")],
  ["march/components/device/device-status", () => import("march/components/device/device-status")],
  ["march/components/device/spirit-level", () => import("march/components/device/spirit-level")],
  ["march/components/device/device-compass", () => import("march/components/device/device-compass")],
  ["march/components/device/wake-lock-toggle", () => import("march/components/device/wake-lock-toggle")],
  ["march/components/device/fullscreen-button", () => import("march/components/device/fullscreen-button")],
  ["march/components/device/pip-button", () => import("march/components/device/pip-button")],
  ["march/components/device/install-prompt", () => import("march/components/device/install-prompt")],
  ["march/components/animation/morph-icon", () => import("march/components/animation/morph-icon")],
  ["march/components/animation/vector-player", () => import("march/components/animation/vector-player")],
  ["march/components/animation/path-draw", () => import("march/components/animation/path-draw")],
  ["march/components/animation/shape-morph", () => import("march/components/animation/shape-morph")],
  ["march/components/animation/sprite-animation", () => import("march/components/animation/sprite-animation")],
  ["march/components/animation/cursor-trail", () => import("march/components/animation/cursor-trail")],
  ["march/components/animation/emoji-burst", () => import("march/components/animation/emoji-burst")],
  ["march/components/animation/theme-switch", () => import("march/components/animation/theme-switch")],
  ["march/components/photo/image-hotspots", () => import("march/components/photo/image-hotspots")],
  ["march/components/time/world-clock", () => import("march/components/time/world-clock")],
];
// the forms / account / settings family (march/confirm: hold, slide and popover confirms; march/settings: the settings
// kit; march/account: sign-in screens, account management, privacy flows; march/guide: shortcuts, idle and session
// screens, rate-limit countdown, onboarding) and each component's own entry: outside the ui barrel
const ACCOUNT_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/confirm", () => import("march/confirm")],
  ["march/settings", () => import("march/settings")],
  ["march/account", () => import("march/account")],
  ["march/guide", () => import("march/guide")],
  ["march/components/confirm/hold-button", () => import("march/components/confirm/hold-button")],
  ["march/components/confirm/slide-to-confirm", () => import("march/components/confirm/slide-to-confirm")],
  ["march/components/confirm/popconfirm", () => import("march/components/confirm/popconfirm")],
  ["march/components/account/sign-in-form", () => import("march/components/account/sign-in-form")],
  ["march/components/account/sign-up-form", () => import("march/components/account/sign-up-form")],
  ["march/components/account/forgot-password-form", () => import("march/components/account/forgot-password-form")],
  ["march/components/account/verify-email", () => import("march/components/account/verify-email")],
  ["march/components/account/magic-link-wait", () => import("march/components/account/magic-link-wait")],
  ["march/components/account/account-switcher", () => import("march/components/account/account-switcher")],
  ["march/components/account/invite-members", () => import("march/components/account/invite-members")],
  ["march/components/account/profile-completion", () => import("march/components/account/profile-completion")],
  ["march/components/account/data-export-request", () => import("march/components/account/data-export-request")],
  ["march/components/account/delete-account", () => import("march/components/account/delete-account")],
  ["march/components/account/age-gate", () => import("march/components/account/age-gate")],
  ["march/components/account/terms-accept", () => import("march/components/account/terms-accept")],
  ["march/components/settings/settings-page", () => import("march/components/settings/settings-page")],
  ["march/components/settings/unsaved-changes-bar", () => import("march/components/settings/unsaved-changes-bar")],
  ["march/components/settings/field-reset", () => import("march/components/settings/field-reset")],
  ["march/components/settings/settings-transfer", () => import("march/components/settings/settings-transfer")],
  ["march/components/guide/onboarding-checklist", () => import("march/components/guide/onboarding-checklist")],
  ["march/components/guide/feature-beacon", () => import("march/components/guide/feature-beacon")],
  ["march/components/guide/shortcut-sheet", () => import("march/components/guide/shortcut-sheet")],
  ["march/components/guide/idle-warning", () => import("march/components/guide/idle-warning")],
  ["march/components/guide/session-expired", () => import("march/components/guide/session-expired")],
  ["march/components/guide/rate-limit-notice", () => import("march/components/guide/rate-limit-notice")],
];
const STUDIO_PARTS: readonly (readonly [string, () => Promise<unknown>])[] = [
  ["march/studio", () => import("march/studio")],
  ["march/studio/core", () => import("march/studio/core")],
  ["march/studio/audio", () => import("march/studio/audio")],
  ["march/studio/render", () => import("march/studio/render")],
  ["march/studio/vfx", () => import("march/studio/vfx")],
  ["march/studio/view", () => import("march/studio/view")],
  ["march/studio/clock", () => import("march/studio/clock")],
  ["march/studio/synth", () => import("march/studio/synth")],
  ["march/studio/sounds", () => import("march/studio/sounds")],
  ["march/studio/ui-sounds", () => import("march/studio/ui-sounds")],
  ["march/vfx", () => import("march/vfx")],
  ["march/vfx/analysis", () => import("march/vfx/analysis")],
  ["march/vfx/stabilize", () => import("march/vfx/stabilize")],
  ["march/vfx/time", () => import("march/vfx/time")],
  ["march/vfx/visualizer", () => import("march/vfx/visualizer")],
  ["march/vfx/demo", () => import("march/vfx/demo")],
  ["march/afx", () => import("march/afx")],
  ["march/afx/presets", () => import("march/afx/presets")],
  ["march/afx/ab", () => import("march/afx/ab")],
  ["march/afx/stretch", () => import("march/afx/stretch")],
  ["march/afx/demo", () => import("march/afx/demo")],
  ["march/media-out", () => import("march/media-out")],
  ["march/vfx/filters/anaglyph", () => import("march/vfx/filters/anaglyph")],
  ["march/vfx/filters/anamorphic-flare", () => import("march/vfx/filters/anamorphic-flare")],
  ["march/vfx/filters/ascii", () => import("march/vfx/filters/ascii")],
  ["march/vfx/filters/auto-white-balance", () => import("march/vfx/filters/auto-white-balance")],
  ["march/vfx/filters/background", () => import("march/vfx/filters/background")],
  ["march/vfx/filters/blur-fill", () => import("march/vfx/filters/blur-fill")],
  ["march/vfx/filters/bokeh", () => import("march/vfx/filters/bokeh")],
  ["march/vfx/filters/brand-colors", () => import("march/vfx/filters/brand-colors")],
  ["march/vfx/filters/camcorder", () => import("march/vfx/filters/camcorder")],
  ["march/vfx/filters/captions", () => import("march/vfx/filters/captions")],
  ["march/vfx/filters/chroma-key", () => import("march/vfx/filters/chroma-key")],
  ["march/vfx/filters/cinema-24", () => import("march/vfx/filters/cinema-24")],
  ["march/vfx/filters/color-match", () => import("march/vfx/filters/color-match")],
  ["march/vfx/filters/comic", () => import("march/vfx/filters/comic")],
  ["march/vfx/filters/condensation", () => import("march/vfx/filters/condensation")],
  ["march/vfx/filters/crt", () => import("march/vfx/filters/crt")],
  ["march/vfx/filters/datamosh", () => import("march/vfx/filters/datamosh")],
  ["march/vfx/filters/day-night", () => import("march/vfx/filters/day-night")],
  ["march/vfx/filters/echo", () => import("march/vfx/filters/echo")],
  ["march/vfx/filters/film-8mm", () => import("march/vfx/filters/film-8mm")],
  ["march/vfx/filters/film-edge", () => import("march/vfx/filters/film-edge")],
  ["march/vfx/filters/flash", () => import("march/vfx/filters/flash")],
  ["march/vfx/filters/flicker", () => import("march/vfx/filters/flicker")],
  ["march/vfx/filters/flow-field", () => import("march/vfx/filters/flow-field")],
  ["march/vfx/filters/focus-peaking", () => import("march/vfx/filters/focus-peaking")],
  ["march/vfx/filters/fog", () => import("march/vfx/filters/fog")],
  ["march/vfx/filters/fractal", () => import("march/vfx/filters/fractal")],
  ["march/vfx/filters/frame-blend", () => import("march/vfx/filters/frame-blend")],
  ["march/vfx/filters/glitch", () => import("march/vfx/filters/glitch")],
  ["march/vfx/filters/god-rays", () => import("march/vfx/filters/god-rays")],
  ["march/vfx/filters/grid-guide", () => import("march/vfx/filters/grid-guide")],
  ["march/vfx/filters/hologram", () => import("march/vfx/filters/hologram")],
  ["march/vfx/filters/lens-drops", () => import("march/vfx/filters/lens-drops")],
  ["march/vfx/filters/lens-flare", () => import("march/vfx/filters/lens-flare")],
  ["march/vfx/filters/letterbox", () => import("march/vfx/filters/letterbox")],
  ["march/vfx/filters/logo", () => import("march/vfx/filters/logo")],
  ["march/vfx/filters/lower-third", () => import("march/vfx/filters/lower-third")],
  ["march/vfx/filters/luma-key", () => import("march/vfx/filters/luma-key")],
  ["march/vfx/filters/lut", () => import("march/vfx/filters/lut")],
  ["march/vfx/filters/mirror", () => import("march/vfx/filters/mirror")],
  ["march/vfx/filters/mood-palette", () => import("march/vfx/filters/mood-palette")],
  ["march/vfx/filters/motion-blur", () => import("march/vfx/filters/motion-blur")],
  ["march/vfx/filters/neon-glow", () => import("march/vfx/filters/neon-glow")],
  ["march/vfx/filters/night-vision", () => import("march/vfx/filters/night-vision")],
  ["march/vfx/filters/noise-texture", () => import("march/vfx/filters/noise-texture")],
  ["march/vfx/filters/outline", () => import("march/vfx/filters/outline")],
  ["march/vfx/filters/paper-cutout", () => import("march/vfx/filters/paper-cutout")],
  ["march/vfx/filters/photo-3d", () => import("march/vfx/filters/photo-3d")],
  ["march/vfx/filters/pip", () => import("march/vfx/filters/pip")],
  ["march/vfx/filters/pixel", () => import("march/vfx/filters/pixel")],
  ["march/vfx/filters/projection", () => import("march/vfx/filters/projection")],
  ["march/vfx/filters/rack-focus", () => import("march/vfx/filters/rack-focus")],
  ["march/vfx/filters/rain", () => import("march/vfx/filters/rain")],
  ["march/vfx/filters/reaction-diffusion", () => import("march/vfx/filters/reaction-diffusion")],
  ["march/vfx/filters/rotoscope", () => import("march/vfx/filters/rotoscope")],
  ["march/vfx/filters/silent-film", () => import("march/vfx/filters/silent-film")],
  ["march/vfx/filters/snow", () => import("march/vfx/filters/snow")],
  ["march/vfx/filters/spectrum-bars", () => import("march/vfx/filters/spectrum-bars")],
  ["march/vfx/filters/split", () => import("march/vfx/filters/split")],
  ["march/vfx/filters/stabilize", () => import("march/vfx/filters/stabilize")],
  ["march/vfx/filters/stained-glass", () => import("march/vfx/filters/stained-glass")],
  ["march/vfx/filters/strobe", () => import("march/vfx/filters/strobe")],
  ["march/vfx/filters/text", () => import("march/vfx/filters/text")],
  ["march/vfx/filters/thermal", () => import("march/vfx/filters/thermal")],
  ["march/vfx/filters/tone-map", () => import("march/vfx/filters/tone-map")],
  ["march/vfx/filters/toon", () => import("march/vfx/filters/toon")],
  ["march/vfx/filters/trails", () => import("march/vfx/filters/trails")],
  ["march/vfx/filters/vhs", () => import("march/vfx/filters/vhs")],
  ["march/vfx/filters/voronoi", () => import("march/vfx/filters/voronoi")],
  ["march/vfx/filters/warp", () => import("march/vfx/filters/warp")],
  ["march/vfx/filters/watermark", () => import("march/vfx/filters/watermark")],
  ["march/vfx/filters/waveform-ring", () => import("march/vfx/filters/waveform-ring")],
  ["march/vfx/filters/zebra", () => import("march/vfx/filters/zebra")],
  ["march/vfx/transitions/defocus", () => import("march/vfx/transitions/defocus")],
  ["march/vfx/transitions/fade", () => import("march/vfx/transitions/fade")],
  ["march/vfx/transitions/glitch-cut", () => import("march/vfx/transitions/glitch-cut")],
  ["march/vfx/transitions/light-leak", () => import("march/vfx/transitions/light-leak")],
  ["march/vfx/transitions/morph", () => import("march/vfx/transitions/morph")],
  ["march/vfx/transitions/page-curl", () => import("march/vfx/transitions/page-curl")],
  ["march/vfx/transitions/pixel-dissolve", () => import("march/vfx/transitions/pixel-dissolve")],
  ["march/vfx/transitions/shape", () => import("march/vfx/transitions/shape")],
  ["march/vfx/transitions/slide", () => import("march/vfx/transitions/slide")],
  ["march/vfx/transitions/spin", () => import("march/vfx/transitions/spin")],
  ["march/vfx/transitions/wipe", () => import("march/vfx/transitions/wipe")],
  ["march/vfx/transitions/zoom", () => import("march/vfx/transitions/zoom")],
  ["march/afx/effects/alien", () => import("march/afx/effects/alien")],
  ["march/afx/effects/auto-gain", () => import("march/afx/effects/auto-gain")],
  ["march/afx/effects/auto-pan", () => import("march/afx/effects/auto-pan")],
  ["march/afx/effects/bitcrusher", () => import("march/afx/effects/bitcrusher")],
  ["march/afx/effects/breath", () => import("march/afx/effects/breath")],
  ["march/afx/effects/cassette", () => import("march/afx/effects/cassette")],
  ["march/afx/effects/cave", () => import("march/afx/effects/cave")],
  ["march/afx/effects/chipmunk", () => import("march/afx/effects/chipmunk")],
  ["march/afx/effects/chorus", () => import("march/afx/effects/chorus")],
  ["march/afx/effects/clarity", () => import("march/afx/effects/clarity")],
  ["march/afx/effects/compressor", () => import("march/afx/effects/compressor")],
  ["march/afx/effects/dc-offset", () => import("march/afx/effects/dc-offset")],
  ["march/afx/effects/declick", () => import("march/afx/effects/declick")],
  ["march/afx/effects/declip", () => import("march/afx/effects/declip")],
  ["march/afx/effects/decrackle", () => import("march/afx/effects/decrackle")],
  ["march/afx/effects/deesser", () => import("march/afx/effects/deesser")],
  ["march/afx/effects/delay", () => import("march/afx/effects/delay")],
  ["march/afx/effects/dereverb", () => import("march/afx/effects/dereverb")],
  ["march/afx/effects/distortion", () => import("march/afx/effects/distortion")],
  ["march/afx/effects/dj-filter", () => import("march/afx/effects/dj-filter")],
  ["march/afx/effects/dynamic-eq", () => import("march/afx/effects/dynamic-eq")],
  ["march/afx/effects/ear-safety", () => import("march/afx/effects/ear-safety")],
  ["march/afx/effects/eq", () => import("march/afx/effects/eq")],
  ["march/afx/effects/exciter", () => import("march/afx/effects/exciter")],
  ["march/afx/effects/expander", () => import("march/afx/effects/expander")],
  ["march/afx/effects/flanger", () => import("march/afx/effects/flanger")],
  ["march/afx/effects/formant", () => import("march/afx/effects/formant")],
  ["march/afx/effects/gate", () => import("march/afx/effects/gate")],
  ["march/afx/effects/giant", () => import("march/afx/effects/giant")],
  ["march/afx/effects/hum", () => import("march/afx/effects/hum")],
  ["march/afx/effects/karaoke", () => import("march/afx/effects/karaoke")],
  ["march/afx/effects/leveler", () => import("march/afx/effects/leveler")],
  ["march/afx/effects/limiter", () => import("march/afx/effects/limiter")],
  ["march/afx/effects/lofi", () => import("march/afx/effects/lofi")],
  ["march/afx/effects/loop-slicer", () => import("march/afx/effects/loop-slicer")],
  ["march/afx/effects/loudness", () => import("march/afx/effects/loudness")],
  ["march/afx/effects/megaphone", () => import("march/afx/effects/megaphone")],
  ["march/afx/effects/metronome", () => import("march/afx/effects/metronome")],
  ["march/afx/effects/mono", () => import("march/afx/effects/mono")],
  ["march/afx/effects/multiband-compressor", () => import("march/afx/effects/multiband-compressor")],
  ["march/afx/effects/noise-reduction", () => import("march/afx/effects/noise-reduction")],
  ["march/afx/effects/overdrive", () => import("march/afx/effects/overdrive")],
  ["march/afx/effects/phaser", () => import("march/afx/effects/phaser")],
  ["march/afx/effects/pitch-correct", () => import("march/afx/effects/pitch-correct")],
  ["march/afx/effects/pitch-shift", () => import("march/afx/effects/pitch-shift")],
  ["march/afx/effects/radio", () => import("march/afx/effects/radio")],
  ["march/afx/effects/reverb", () => import("march/afx/effects/reverb")],
  ["march/afx/effects/reverse", () => import("march/afx/effects/reverse")],
  ["march/afx/effects/robot", () => import("march/afx/effects/robot")],
  ["march/afx/effects/sidechain-pump", () => import("march/afx/effects/sidechain-pump")],
  ["march/afx/effects/silence-skip", () => import("march/afx/effects/silence-skip")],
  ["march/afx/effects/spatial", () => import("march/afx/effects/spatial")],
  ["march/afx/effects/stereo-image", () => import("march/afx/effects/stereo-image")],
  ["march/afx/effects/stereo-width", () => import("march/afx/effects/stereo-width")],
  ["march/afx/effects/telephone", () => import("march/afx/effects/telephone")],
  ["march/afx/effects/tremolo", () => import("march/afx/effects/tremolo")],
  ["march/afx/effects/vibrato", () => import("march/afx/effects/vibrato")],
  ["march/afx/effects/vinyl", () => import("march/afx/effects/vinyl")],
  ["march/afx/effects/vocoder", () => import("march/afx/effects/vocoder")],
  ["march/afx/analysis/bpm", () => import("march/afx/analysis/bpm")],
  ["march/afx/analysis/key", () => import("march/afx/analysis/key")],
  ["march/afx/analysis/onsets", () => import("march/afx/analysis/onsets")],
  ["march/afx/analysis/phase", () => import("march/afx/analysis/phase")],
  ["march/afx/analysis/spectrogram", () => import("march/afx/analysis/spectrogram")],
  ["march/media-out/wav", () => import("march/media-out/wav")],
  ["march/media-out/gif", () => import("march/media-out/gif")],
  ["march/media-out/webm", () => import("march/media-out/webm")],
  ["march/media-out/encode", () => import("march/media-out/encode")],
  ["march/media-out/frames", () => import("march/media-out/frames")],
  ["march/media-out/offline", () => import("march/media-out/offline")],
];
// march/components/<name> or march/components/<category>/<name> (the package's own path): either loads the part by name
const loadOwn = (code: string): Promise<unknown> => Promise.all([...new Map([...code.matchAll(/from\s*["'](march\/components\/(?:[a-z][a-z0-9-]*\/)?([a-z][a-z0-9-]*))["']/g)].map((m) => [m[1]!, m[2]!] as const))]
  .filter(([spec, f]) => OWN_PARTS[f] && !(spec in MODULES)).map(([spec, f]) => OWN_PARTS[f]!().then((m) => { MODULES[spec] = m })));
async function loadPacks(code: string): Promise<void> {
  // march/landing is not in the ui barrel (its own lazy chunk): loaded once, when the code imports it
  if (!MODULES["march/landing"] && /["']march\/landing["']/.test(code)) MODULES["march/landing"] = await import("march/landing");
  // march/charts too (its own entry: LineChart, BarChart, PieChart, Heatmap, Stat, Sparkline, ProgressRing, BarList)
  if (!MODULES["march/charts"] && /["']march\/charts["']/.test(code)) MODULES["march/charts"] = await import("march/charts");
  // march/led too (its own entry: LedBoard, LedEyes, LedMatrix, PixelFont, PixelSprite and the LED frame / text helpers)
  if (!MODULES["march/led"] && /["']march\/led["']/.test(code)) MODULES["march/led"] = await import("march/led");
  // march/audio too (audioSource: the microphone, a media element, a stream, a synthesized demo or any number, for
  // LevelMeter, Gauge's VU needle, Oscilloscope, Spectrum, Waveform and AudioReactive)
  if (!MODULES["march/audio"] && /["']march\/audio["']/.test(code)) MODULES["march/audio"] = await import("march/audio");
  // march/mask too (the input mask engine, its presets and validators, and the use:mask behavior): their own entries,
  // not in the ui barrel, so a `licenseKey` from march/mask/presets is the preset and not undefined
  for (const [spec, load] of MASK_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of IMAGE_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of PLAYER_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of STUDIO_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of VIDEO_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of LIBRARY_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of OFFICE_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of CAPTURE_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of LOCATION_TIME_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of APP_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of ENTRY_TOUCH_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of TEXT_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of WORKSPACE_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of ACCOUNT_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of FILES_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of SERVICE_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  for (const [spec, load] of MANAGER_PARTS) if (!MODULES[spec] && new RegExp(`["']${spec}["']`).test(code)) MODULES[spec] = await load();
  // march/designer too (the UI designer: UiDesigner and its parts, DesignPreview, the headless core) and its core alone
  if (!MODULES["march/designer"] && /["']march\/designer["']/.test(code)) MODULES["march/designer"] = await import("march/designer");
  if (!MODULES["march/designer/core"] && /["']march\/designer\/core["']/.test(code)) MODULES["march/designer/core"] = await import("march/designer/core");
  // march/table too (Table, createTable, column: sorting, filters, selection, virtual rows)
  if (!MODULES["march/table"] && /["']march\/table["']/.test(code)) MODULES["march/table"] = await import("march/table");
  // march/schema too (schema(), field types, validation: a form from one definition)
  if (!MODULES["march/schema"] && /["']march\/schema["']/.test(code)) MODULES["march/schema"] = await import("march/schema");
  // march/router too: every router the code makes keeps an address of its own (memoryHistory), so the preview never
  // changes the page's address, title or back button
  if (!MODULES["march/router"] && /["']march\/router["']/.test(code)) {
    const router = await import("march/router");
    MODULES["march/router"] = { ...router, createRouter: (o: Parameters<typeof router.createRouter>[0]) => {
      return router.createRouter({ ...o, history: o.history ?? router.memoryHistory() });
    } };
  }
  // march/fx (particles, confetti, spotlight) when the code imports it, and the motion transitions (transition:fly,
  // <For animate>) when it uses them: both read on first use, so a preview without them loads neither
  if (!MODULES["march/fx"] && /["']march\/fx["']/.test(code)) MODULES["march/fx"] = await import("march/fx");
  // march/app-ui (AppUI, the dock and its presets) the same way: a big module, only for the code that uses it
  if (!MODULES["march/app-ui"] && /["']march\/app-ui["']/.test(code)) MODULES["march/app-ui"] = await import("march/app-ui");
  // text animations (split, wave, rise…) and their list with descriptions
  if (!MODULES["march/motion/text"] && /["']march\/motion\/text["']/.test(code)) MODULES["march/motion/text"] = await import("march/motion/text");
  if (!MODULES["march/motion/text/meta"] && /["']march\/motion\/text\/meta["']/.test(code)) MODULES["march/motion/text/meta"] = await import("march/motion/text/meta");
  if (/transition|animate|flip/i.test(code)) await import("march/motion/install");
  await loadOwn(code);
  const ids = [...new Set([...code.matchAll(/from\s*["']march\/icons\/([a-z][a-z0-9-]*)["']/g)].map((m) => m[1]!))]
    .filter((id) => !(`march/icons/${id}` in MODULES) && !["packs", "catalog", "pack-paint"].includes(id));
  await Promise.all(ids.map((id) => {
    let p = packLoads.get(id);
    if (!p) {
      p = throttleBypass(() => fetch(new URL(`../icon-packs/${id}.json`, import.meta.url))).then((r) => { if (!r.ok) throw new Error(`march/icons/${id}: ${r.status}`); return r.json() as Promise<PackJson> })
        .then((pk) => { MODULES[`march/icons/${id}`] = Object.fromEntries(pk.icons.map(([name, exp, d, flags = 0, eo]) => [exp, packIcon(name, d, {
          vb: pk.vb, ...(pk.sw ? { sw: pk.sw } : {}), ...(pk.fill || flags & 2 ? { fill: true } : {}), ...(flags & 1 ? { rtl: true } : {}), ...(eo ? { eo } : {}),
        })])) })
      p.catch(() => packLoads.delete(id))
      packLoads.set(id, p)
    }
    return p
  }));
}

// the preview code's console: every method (log, info, warn, error, debug, assert, table, dir, trace, count, time,
// group, clear) goes to MarchIDE's Console too, as an event it draws (a table as a table, a group indented, a count with
// its number, a timer with its time). A call is the code's when it comes from one of its modules (they run from blob:
// URLs: their stack says so); the page's own calls stay where they were. The browser's console still gets every call.
type ConsoleLevel = "log" | "info" | "warn" | "error" | "debug";
/** What the Console is told: a line (its level and arguments), a table (its data and columns), or "clear". */
export type ConsoleEvent = { kind: ConsoleLevel; args: unknown[]; depth: number; uncaught?: boolean } | { kind: "table"; data: unknown; columns?: string[]; depth: number } | { kind: "clear" };
let consoleCb: ((e: ConsoleEvent) => void) | null = null;
let consoleHooked = false, depth = 0;
const counts = new Map<string, number>(), timers = new Map<string, number>();
const fromCode = (): boolean => /\bblob:/.test(new Error().stack ?? "");
const hookConsole = (): void => {
  if (consoleHooked) return;
  consoleHooked = true;
  const c = console as unknown as Record<string, (...a: unknown[]) => void>;
  const say = (e: ConsoleEvent): void => { try { consoleCb?.(e) } catch { /* the Console's own trouble */ } };
  const line = (kind: ConsoleLevel, args: unknown[]): void => say({ kind, args, depth });
  const ms = (t: number): string => `${(performance.now() - t).toFixed(1)} ms`;
  const wrap = (name: string, mine: (...a: unknown[]) => void): void => {
    const own = c[name]?.bind(console);
    if (!own) return;
    c[name] = (...args: unknown[]) => { own(...args); if (consoleCb && fromCode()) mine(...args); };
  };
  for (const level of ["log", "info", "warn", "error", "debug"] as const) wrap(level, (...a) => line(level, a));
  wrap("assert", (cond, ...a) => { if (!cond) line("error", ["Doğrulama başarısız:", ...(a.length ? a : ["console.assert"])]); });
  wrap("table", (data, columns) => say({ kind: "table", data, ...(Array.isArray(columns) ? { columns: columns.map(String) } : {}), depth }));
  wrap("dir", (v) => line("log", [v]));
  wrap("dirxml", (...a) => line("log", a));
  wrap("trace", (...a) => {
    const where = (new Error().stack ?? "").split("\n").filter((l) => /blob:/.test(l)).slice(1, 4).map((l) => l.trim().replace(/blob:[^\s)]+\//, "").replace(/^at /, ""));
    line("log", ["Trace:", ...a, ...(where.length ? [`\n  ${where.join("\n  ")}`] : [])]);
  });
  wrap("count", (label = "default") => { const k = String(label), n = (counts.get(k) ?? 0) + 1; counts.set(k, n); line("log", [`${k}: ${n}`]); });
  wrap("countReset", (label = "default") => { counts.set(String(label), 0); });
  wrap("time", (label = "default") => { timers.set(String(label), performance.now()); });
  wrap("timeLog", (label = "default", ...a) => { const t = timers.get(String(label)); line("log", t === undefined ? [`Zamanlayıcı yok: ${String(label)}`] : [`${String(label)}: ${ms(t)}`, ...a]); });
  wrap("timeEnd", (label = "default") => { const k = String(label), t = timers.get(k); timers.delete(k); line("log", [t === undefined ? `Zamanlayıcı yok: ${k}` : `${k}: ${ms(t)} (bitti)`]); });
  wrap("group", (...a) => { line("log", a.length ? a : ["grup"]); depth++; });
  wrap("groupCollapsed", (...a) => { line("log", a.length ? a : ["grup"]); depth++; });
  wrap("groupEnd", () => { depth = Math.max(0, depth - 1); });
  wrap("clear", () => { depth = 0; say({ kind: "clear" }); });
  // what the code throws and does not catch (and promises it leaves rejected) is an error line too
  // (March re-throws what no <Try> caught from its own module: the error's stack, not the event's file, says it is the code's)
  globalThis.addEventListener?.("error", (e: ErrorEvent) => { if (consoleCb && (/^blob:/.test(e.filename ?? "") || /blob:/.test(String((e.error as Error)?.stack ?? "")))) say({ kind: "error", args: [e.error ?? e.message], depth, uncaught: true }); });
  globalThis.addEventListener?.("unhandledrejection", (e: PromiseRejectionEvent) => { const st = String((e.reason as Error)?.stack ?? ""); if (consoleCb && /\bblob:/.test(st)) say({ kind: "error", args: [e.reason], depth, uncaught: true }); });
};
/** Called with each console event of the preview's code (a line, a table, a clear). */
export function onConsole(cb: (e: ConsoleEvent) => void): void { consoleCb = cb; hookConsole(); }
/** A new run: counters, timers and groups start again. */
export function resetConsole(): void { counts.clear(); timers.clear(); depth = 0; }

// where each element is written (MarchIDE's build marks them: the compiler's sourceMarks): a component's usage line on
// its root elements (m:src), over the line of its definition
registerMProp("src", (el, v) => { if (v) el.setAttribute("data-m-src", String(v)); });
/** The element the code wrote at a place of the preview (Alt+click): its file and line (a mark is "file:line:col";
 *  an older build's "file:line" reads too). */
export function sourceAt(node: Node | null): { file: string; line: number } | null {
  const el = (node instanceof Element ? node : node?.parentElement)?.closest?.("[data-m-src]");
  const m = el ? /^(.*?):(\d+)(?::\d+)?$/.exec(el.getAttribute("data-m-src") ?? "") : null;
  return m ? { file: m[1]!, line: Number(m[2]) } : null;
}
/** The elements the code wrote on a line of a file (the editor's caret line): to outline them. */
export function elementsAt(root: Element, file: string, line: number): Element[] {
  const at = `${file}:${line}`;
  return [...root.querySelectorAll(`[data-m-src="${CSS.escape(at)}"], [data-m-src^="${CSS.escape(`${at}:`)}"]`)];
}

/** `import { a as b, c } from "march/x";` → `const { a: b, c } = __marchPreview["march/x"];` (and `* as x`). */
export function link(code: string): string {
  const mod = (path: string): string => `globalThis.__marchPreview[${JSON.stringify(path)}]`;
  // only import statements: at the start of a line (as the bundler writes them) or right after a `;` (the release
  // build is minified: its imports follow each other on one line); the same words inside a string (a message showing
  // an import line) stay as they are
  return code
    // (the statement's own `;` stays in the code: the next import of a minified line starts right after it)
    .replace(/(^|;)\s*import\s*\{([^}]*)\}\s*from\s*["'](march(?:\/[^"']*)?)["']/gm, (_, at: string, names: string, path: string) => `${at}const {${names.replace(/\s+as\s+/g, ": ")}} = ${mod(path)}`)
    .replace(/(^|;)\s*import\s*\*\s*as\s+([\w$]+)\s*from\s*["'](march(?:\/[^"']*)?)["']/gm, (_, at: string, name: string, path: string) => `${at}const ${name} = ${mod(path)}`)
    .replace(/(^|;)\s*import\s*["']march(?:\/[^"']*)?["']/gm, "$1")
    // a dynamic import goes through the preview's network speed
    .replace(/(^|[^.\w$])import\s*\(/g, "$1globalThis.__marchPreview.__import(");
}

// the props of what is rendered: a channel. setProps draws the already loaded component again with the new props
// (milliseconds: no build, no new module). A redraw rather than a live update, so every kind of prop takes effect,
// also the ones a component reads only once (Button's block, an icon…). `parts` are the props of the components drawn
// inside it, by name (m:parts: { Spinner: { size: "sm" } }).
/** Props as given → props a component takes: an icon prop comes as the icon's name ("plus" or "icon:plus"). */
const resolve = (props: Record<string, unknown>): Record<string, unknown> => Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined)
  .map(([k, v]) => {
    const name = typeof v === "string" ? (v.startsWith("icon:") ? v.slice(5) : /icon/i.test(k) ? v : "") : "";
    return [k, name && name in icons ? (icons as Record<string, unknown>)[name] : v];
  }));
type Parts = Record<string, Record<string, unknown>>;
type Props = Record<string, unknown>;
type Comp = (p: object) => unknown;
const draw = (C: Comp, el: HTMLElement, props: Props, parts: Parts, cell = ""): (() => void) => {
  el.replaceChildren();
  const { children, ...rest } = props;
  // m:color, m:theme… (the common props) go on what the component draws, as the compiler writes them
  const common: Record<string, unknown> = {};
  for (const k of Object.keys(rest)) if (k.startsWith("m:")) { if (rest[k] !== undefined) common[k.slice(2)] = rest[k]; delete rest[k]; }
  // sx: its classes on the component's root, as the compiler sends a component's sx
  if ("sx" in rest) { if (rest["sx"] !== undefined) common["sx"] = rest["sx"]; delete rest["sx"]; }
  const own = resolve(rest);
  // m:parts: the components by themselves (this runtime's ui), each with its props
  const map = new Map<unknown, Record<string, unknown>>();
  for (const [name, p] of Object.entries(parts)) { const comp = (ui as Record<string, unknown>)[name] ?? (MODULES["march/landing"] as Record<string, unknown> | undefined)?.[name] ?? (MODULES["march/charts"] as Record<string, unknown> | undefined)?.[name] ?? (MODULES["march/table"] as Record<string, unknown> | undefined)?.[name] ?? (MODULES["march/led"] as Record<string, unknown> | undefined)?.[name]; if (typeof comp === "function" && Object.keys(p).length) map.set(comp, resolve(p)); }
  const bare = (): unknown => (children === undefined || children === "" ? core.h(C, own) : core.h(C, own, children));
  const make = (): unknown => (Object.keys(common).length ? mProps(bare(), common) : bare());
  // the cell is the root of its instances' keys (Hierarchy): counted afresh on every draw, so a key stays the same
  const scope = el.closest<HTMLElement>(".m-overlay-scope");
  const stopDraw = core.render(() => { core.provide(PARENT, { id: 0, key: cell, counts: new Map() }); if (scope) core.provide(OverlayScopeContext, scope); return map.size ? withParts(map as never, make) : make() }, el);
  // a drawing (the first, or again with new props) is no update of the reactivity: the inspector does not count it
  domWatch?.takeRecords();
  return stopDraw;
};
// every component the module exports has a cell of its own: the preview is split into as many cells
interface Cell { C: Comp; el: HTMLElement; dispose: () => void; /** What it was drawn with (sigOf): the same again draws nothing. */ sig?: string }
/** A cell's props, parts and the per-instance values as text: handlers by their source (a new closure of the same code
 * is the same handler), an element by its markup; null when it cannot be read (then the cell is drawn again). */
const sigOf = (props: Props, parts: Parts): string | null => {
  try {
    return JSON.stringify([props, parts, commonOf(instProps)], (_k, v: unknown) =>
      typeof v === "function" ? `fn:${String(v)}` : v instanceof Node ? `node:${v instanceof Element ? v.outerHTML : v.textContent}` : v);
  } catch { return null; }
};
let last: { url: string; cells: Map<string, Cell> } | null = null;
// the module's data (its signals and computed values, exported by the playground as __marchData): watched, and set
let data: Record<string, unknown> = {}, dataStop: (() => void) | null = null, onDataCb: ((values: Record<string, unknown>) => void) | null = null;
const isSignal = (v: unknown): v is ((() => unknown) & { set: (x: unknown) => void }) => typeof v === "function" && typeof (v as { set?: unknown }).set === "function";
/** Called with the current values of the module's data whenever one of them changes. */
export function onData(cb: (values: Record<string, unknown>) => void): void { onDataCb = cb; }
/** Set a signal of the module (the preview follows at once). */
export function setData(name: string, value: unknown): void { const s = data[name]; if (isSignal(s)) s.set(value); }
const watchData = (): void => {
  dataStop?.(); dataStop = null;
  if (!Object.keys(data).length) { onDataCb?.({}); return; }
  dataStop = core.createRoot((dispose) => {
    core.effect(() => { const snap: Record<string, unknown> = {}; for (const [k, v] of Object.entries(data)) snap[k] = typeof v === "function" ? (v as () => unknown)() : v; onDataCb?.(snap); });
    return dispose;
  });
};
// the language: the code is built with i18n (what it shows goes through March's _tr), so a language is March's own:
// its texts are registered as that locale's messages and the locale is switched. Only the shown texts are written
// again; nothing is drawn again and the components keep their state. The default is the code's own texts (the page's
// own locale, whose library texts stay as they are).
const ownLocale = core.locale.peek();
let userTexts: { code: string; keys: string[] } | null = null;
let lastProps: Record<string, Props> = {}, lastParts: Record<string, Parts> = {};
/** The preview's language: its code and dictionary (the code's text → its translation), or null for the code's own
 *  texts. What is shown is written in it in place: the components keep their state. */
export function setLanguage(code: string | null, next: Record<string, string> | null): void {
  // the previous language's texts go (a text removed from its file must not stay translated)
  if (userTexts) {
    removeMessages(userTexts.code, userTexts.keys); // what is shown follows (also when the locale stays the same)
    userTexts = null;
  }
  if (!code || !next) { core.locale.set(ownLocale); return; }
  core.messages(code, next);
  userTexts = { code, keys: Object.keys(next) };
  core.locale.set(code);
}
/** Send new props (and parts) to the rendered components, by name (the Properties panel calls it on every change). */
export function setProps(props: Record<string, Props>, parts: Record<string, Parts> = {}, force = false): void {
  lastProps = props; lastParts = parts;
  if (!last) return;
  // a cell the props do not name is the previous file's (the tab changed, its build has not run yet): left as it is,
  // not drawn again without its props (a component with a required prop would throw)
  // a cell whose props did not change is not drawn again (the panel sends them right after every run: a second draw
  // restarted the example, its entrance animations played twice)
  for (const [name, cell] of last.cells) {
    if (!(name in props)) continue;
    const sig = sigOf(props[name] ?? {}, parts[name] ?? {});
    if (!force && sig != null && sig === cell.sig) continue;
    cell.dispose(); cell.dispose = draw(cell.C, cell.el, props[name] ?? {}, parts[name] ?? {}, name); cell.sig = sig ?? undefined;
  }
}
/**
 * Run `code` (an ES module) and render every component it exports (a name with a capital letter) into a cell of
 * `el`, each with its `props` and `parts` by name (then setProps); the previous run is removed. Returns the names.
 */
export async function run(code: string, el: HTMLElement, props: Record<string, Props> = {}, parts: Record<string, Parts> = {}): Promise<string[]> {
  await loadPacks(code);
  resetConsole();
  newRun();
  const url = URL.createObjectURL(new Blob([link(code)], { type: "text/javascript" }));
  // the extensions the previous run registered (extend / intercept at the module's top) go with it
  core.extensions.clear();
  watchTree();
  let mod: Record<string, unknown>;
  try { mod = await import(/* @vite-ignore */ url) as Record<string, unknown>; }
  catch (e) { URL.revokeObjectURL(url); throw e; }
  const comps = Object.entries(mod).filter(([k, v]) => /^[A-Z]/.test(k) && typeof v === "function") as [string, Comp][];
  if (!comps.length) { URL.revokeObjectURL(url); throw new Error("dışa aktarılan bir bileşen yok"); }
  stop();
  lastProps = props; lastParts = parts;
  el.replaceChildren();
  el.dataset["cells"] = String(comps.length);
  // what the code puts on "the page" stays in the preview: the preview is an overlay scope (its fixed layers cover it,
  // not the page) and has a toast stack of its own (toast() then opens none on the page). Set before the cells are
  // drawn: a drawer or dialog drawn open finds the scope then
  el.classList.add("m-overlay-scope");
  el.style.setProperty("position", "relative");
  el.style.setProperty("contain", "layout");
  const cells = new Map<string, Cell>();
  for (const [name, C] of comps) {
    const box = document.createElement("section");
    box.className = "sc-pv-cell";
    box.dataset["pv"] = name;
    box.setAttribute("aria-label", name);
    const tag = document.createElement("span");
    tag.className = "sc-pv-name";
    // a top-level element of the file (SourceEditor_1): its tag and its number
    tag.textContent = name.replace(/_(\d+)$/, " #$1");
    const stage = document.createElement("div");
    stage.className = "sc-pv-stage";
    box.append(tag, stage);
    el.append(box);
    cells.set(name, { C, el: stage, dispose: draw(C, stage, props[name] ?? {}, parts[name] ?? {}, name), sig: sigOf(props[name] ?? {}, parts[name] ?? {}) ?? undefined });
  }
  const toasts = document.createElement("div");
  toasts.className = "sc-pv-toasts";
  toasts.style.setProperty("display", "contents");
  el.append(toasts);
  // a fallback: an example that renders its own <ToastHost /> shows its toasts there only
  toastStop = core.render(() => core.h(ui.ToastHost as never, { fallback: true }), toasts);
  last = { url, cells };
  data = (mod["__marchData"] as Record<string, unknown> | undefined) ?? {};
  watchData();
  // the first drawing is no update: what the observer holds of it goes
  domWatch?.takeRecords(); domCounts.clear(); notifyProbes();
  return [...cells.keys()];
}
/**
 * Run a project's entry (layout: "project"): its default export (else its first exported component) is the app,
 * drawn once into `el` at full size, as the page it is: no cells, no names, no props from a panel. The previous run
 * (and the stylesheets its files adopted) goes first. Returns the app's name.
 */
export async function runApp(code: string, el: HTMLElement): Promise<string> {
  await loadPacks(code);
  resetConsole();
  newRun();
  stop();
  // the stylesheets the last run's files adopted (a .css import) go with it: a removed rule must not stay
  const own = (globalThis as { __marchSheets?: CSSStyleSheet[] }).__marchSheets ?? [];
  if (own.length) { document.adoptedStyleSheets = document.adoptedStyleSheets.filter((x) => !own.includes(x)); own.length = 0; }
  core.extensions.clear();
  watchTree();
  const url = URL.createObjectURL(new Blob([link(code)], { type: "text/javascript" }));
  let mod: Record<string, unknown>;
  try { mod = await import(/* @vite-ignore */ url) as Record<string, unknown>; }
  catch (e) { URL.revokeObjectURL(url); throw e; }
  const entry = (typeof mod["default"] === "function" ? ["App", mod["default"]] : Object.entries(mod).find(([k, v]) => /^[A-Z]/.test(k) && typeof v === "function")) as [string, Comp] | undefined;
  if (!entry) { URL.revokeObjectURL(url); throw new Error("giriş dosyası bir bileşen dışa aktarmıyor (export default function App)"); }
  el.replaceChildren();
  el.dataset["cells"] = "app";
  el.classList.add("m-overlay-scope", "sc-pv-app");
  const stage = document.createElement("div");
  stage.className = "sc-pv-app-root";
  const toasts = document.createElement("div");
  toasts.style.setProperty("display", "contents");
  el.append(stage, toasts);
  const dispose = draw(entry[1], stage, {}, {}, entry[0]);
  toastStop = core.render(() => core.h(ui.ToastHost as never, { fallback: true }), toasts);
  last = { url, cells: new Map([[entry[0], { C: entry[1], el: stage, dispose }]]) };
  data = (mod["__marchData"] as Record<string, unknown> | undefined) ?? {};
  watchData();
  domWatch?.takeRecords(); domCounts.clear(); notifyProbes();
  return entry[0];
}
/**
 * Run a line of JavaScript the Terminal was given, in the running preview: the module's data (its signals and
 * computed values: `count`, `count.set(5)`), March's modules (`march`, `ui`, `icons`, `theme`, `motion`) and what the
 * page gives in `scope` ($el, $props…) are in scope. An expression gives its value (awaited); a line of statements runs
 * (nothing is kept between lines). Like the build, the line is a module imported from a blob: URL (no eval).
 */
export async function evaluate(line: string, scope: Record<string, unknown> = {}): Promise<unknown> {
  const all: Record<string, unknown> = { march: core, ui, icons, theme, motion, ...data, ...scope };
  const names = Object.keys(all).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k));
  (globalThis as Record<string, unknown>)["__marchEval"] = all;
  // the module marks that it ran: an error after that is the line's own (a JSON.parse…), not a line that is no expression
  const head = `globalThis.__marchEvalRan = true;\nconst { ${names.join(", ")} } = globalThis.__marchEval;\n`;
  const g = globalThis as Record<string, unknown>;
  g["__marchEvalRan"] = false;
  const load = async (body: string): Promise<unknown> => {
    const url = URL.createObjectURL(new Blob([link(head + body)], { type: "text/javascript" }));
    try { return ((await import(/* @vite-ignore */ url)) as { default: unknown }).default; }
    finally { URL.revokeObjectURL(url); }
  };
  const src = line.trim().replace(/;+$/, "");
  let first: unknown;
  try { return await load(`export default await (async () => (\n${src}\n))();\n`); }
  catch (e) { if (!(e instanceof SyntaxError) || g["__marchEvalRan"]) throw e; first = e; }
  // statements whose last one is an expression (const x = 2; x * 10): that one's value
  const cut = src.lastIndexOf(";");
  if (cut > 0) {
    try { return await load(`export default await (async () => {\n${src.slice(0, cut + 1)}\nreturn (\n${src.slice(cut + 1)}\n);\n})();\n`); }
    catch (e) { if (!(e instanceof SyntaxError) || g["__marchEvalRan"]) throw e; }
  }
  // not an expression: statements; when they do not parse either, the expression's error is the one to read
  try { return await load(`export default await (async () => {\n${src}\n})();\n`); }
  catch (e) { throw e instanceof SyntaxError && !g["__marchEvalRan"] ? first : e; }
}
/** What the playground's Extensions tab shows: the extensions the code registered (this runtime's March), the props
 * they add to each named component, and what they did to the components drawn in the preview. */
export interface ExtensionInfo {
  list: ReturnType<typeof core.extensions.list>;
  props: Record<string, { extension: string; props: Record<string, { type?: string; default?: unknown; doc?: string; values?: readonly unknown[] }> }[]>;
  traces: { cell: string; component: string; steps: { name: string; did: string[]; before?: Record<string, unknown>; after?: Record<string, unknown> }[] }[];
}
let named = false;
export function extensionInfo(names: readonly string[]): ExtensionInfo {
  const ext = core.extensions;
  // names survive the build's minifying: March's components by their export names, the code's by its own
  if (!named) { named = true; ext.name(ui as unknown as Record<string, unknown>); }
  if (last) ext.name(Object.fromEntries([...last.cells].map(([n, c]) => [n, c.C])));
  const comp = (n: string): unknown => last?.cells.get(n)?.C ?? (ui as Record<string, unknown>)[n];
  const props: ExtensionInfo["props"] = {};
  for (const n of names) { const c = comp(n); if (typeof c === "function") props[n] = ext.propsOf(c as never); }
  const traces: ExtensionInfo["traces"] = [];
  for (const [cell, c] of last?.cells ?? []) for (const t of ext.within(c.el)) traces.push({ cell, ...t });
  // MarchIDE's own recorder (the Hierarchy) is not one of the code's extensions
  const mine = (x: { name?: unknown }): boolean => x.name === "march-ide-hierarchy";
  return { list: core.untrack(() => ext.list()).filter((x) => !mine(x as { name?: unknown })), props, traces: traces.map((t) => ({ ...t, steps: t.steps.filter((x) => !mine(x)) })).filter((t) => t.steps.length) };
}
// MarchIDE's Hierarchy: every component instance the preview draws, with the instance that drew it. A path test makes
// March run each instance under an owner of its own (dom/extend.ts), so an instance provides its id to what it creates,
// now or later (a list's new row, an If's branch). Control flow (If, For…) is plumbing, not a component of the page.
export interface TreeItem { id: number; parent: number; name: string; key: string; elId: string; text: string; written?: Record<string, string | number | boolean> }
// where an instance stands: its id, its key (the cell, then each instance down to it with its place among the ones of
// the same name: "SaveBar/SaveBar:0/Button:1") and how many of each name it has made so far
interface Place { id: number; key: string; counts: Map<string, number> }
const PARENT: { id: symbol; defaultValue: Place } = { id: Symbol("ide.parent"), defaultValue: { id: 0, key: "", counts: new Map() } };
const HIDDEN: Place = { id: -1, key: "", counts: new Map() }, OWN = new Set(["ToastHost"]);
const PLUMBING = new Set(["If", "Else", "For", "Switch", "Match", "Await", "Dynamic", "Portal", "Try", "Fragment", "Show"]);
const instances = new Map<number, { id: number; parent: number; name: string; key: string; roots: () => Element[]; written?: Record<string, string | number | boolean> }>();
/** The plain values (text, number, yes / no) an instance's code writes: Properties starts from them, so a value the
 * example sets (look="crt") shows as chosen and the default can be picked to undo it. Read without tracking. */
const writtenOf = (p: Props): Record<string, string | number | boolean> => {
  const out: Record<string, string | number | boolean> = {};
  for (const k of Object.keys(p)) {
    if (k === "children" || k.startsWith("on") || k.startsWith("m:")) continue;
    let v: unknown;
    // a prop written as an expression is a getter here: reading it gives its value now
    try { v = core.untrack(() => (p as Record<string, unknown>)[k]); } catch { continue; }
    if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") out[k] = v;
  }
  return out;
};
let instSeq = 0, treeCb: (() => void) | null = null, treeQueued = false;
const treeChanged = (): void => { if (treeQueued || !treeCb) return; treeQueued = true; queueMicrotask(() => { treeQueued = false; treeCb?.() }) };
// props given to one instance (by its key) in MarchIDE's Properties: over its own, on that instance only
let instProps: Record<string, Props> = {};
// the same map as a signal: an instance reads its Properties values through it, so a new value reaches the live
// instance (its own animation runs: a Gauge's needle swings, a chart's bars grow) instead of a redraw that starts it at
// the new value. Only the common props (m:…, sx), applied around what the component draws, still need a redraw.
const instLive = core.signal<Record<string, Props>>({});
const isCommon = (k: string): boolean => k.startsWith("m:") || k === "sx";
/** The common props of every instance (what still redraws a cell when it changes). */
const commonOf = (map: Record<string, Props>): Record<string, Props> => Object.fromEntries(Object.entries(map).map(([k, p]) => [k, Object.fromEntries(Object.entries(p).filter(([x]) => isCommon(x)))]).filter(([, p]) => Object.keys(p as object).length));
/** `p` with the instance's live Properties values on top: a value set there wins over the code's, read reactively. */
const liveProps = (p: Props, key: string): Props => {
  const extra = (): Props | undefined => instLive()[key];
  // each prop reads only its own value (one memo per prop): a new Properties value re-runs only what reads that prop,
  // so a component's other computations (a Gauge's needle follower) are not rebuilt and its animation runs
  const memo = new Map<string, () => { set: boolean; v: unknown }>();
  const slot = (k: string): { set: boolean; v: unknown } => {
    let m = memo.get(k);
    if (!m) {
      m = core.createRoot(() => core.computed(() => { const e = extra(); return e && k in e && !isCommon(k) ? { set: true, v: e[k] } : { set: false, v: undefined }; },
        { equals: (a, b) => !!a && !!b && a.set === b.set && a.v === b.v }));
      memo.set(k, m);
    }
    return m();
  };
  const own = (k: string | symbol): boolean => typeof k === "string" && slot(k).set;
  // the m: props (applied around what the component draws, not given to it)
  const hidden = (k: string | symbol): boolean => typeof k === "string" && k.startsWith("m:");
  return new Proxy({} as Props, {
    get: (_t, k) => (own(k) ? resolve({ [k as string]: slot(k as string).v })[k as string] : hidden(k) ? undefined : (p as Record<string | symbol, unknown>)[k]),
    has: (_t, k) => own(k) || (!hidden(k) && k in p),
    ownKeys: () => [...new Set([...Reflect.ownKeys(p).filter((k) => !hidden(k)), ...Object.keys(core.untrack(extra) ?? {}).filter((k) => !isCommon(k))])],
    // the code's own props keep their descriptors (a getter stays a getter, a value a value: code that copies props by
    // descriptor sees what it saw before); a Properties value is a getter, read live
    getOwnPropertyDescriptor: (_t, k) => {
      if (own(k)) return { configurable: true, enumerable: true, get: () => resolve({ [k as string]: slot(k as string).v })[k as string] };
      if (hidden(k)) return undefined;
      const d = Reflect.getOwnPropertyDescriptor(p, k);
      return d ? { ...d, configurable: true } : undefined;
    },
  });
};
// what Properties gave wins over the same prop written in code: the compiler applies `<Card m:theme="mint">` around
// the instance (mProps(h(Card…), …)), after this extension, so the given values are applied once more after that
const afterCode = <T>(out: T, given: Record<string, unknown>): T => {
  if (!Object.keys(given).length) return out;
  if (typeof out === "function") return (() => afterCode((out as () => unknown)(), given)) as T;
  queueMicrotask(() => mProps(out, given));
  return out;
};
const HIERARCHY = core.defineExtension({
  name: "march-ide-hierarchy", order: -1000,
  render: (next, p, ctx) => {
    const name = ctx.info.name, parent = core.useContext(PARENT);
    if (!name || PLUMBING.has(name)) return next(p);
    // the preview's own parts (its toast stack and the toasts in it) are not the page's: neither they nor what they
    // draw are listed (HIDDEN is passed down)
    if (parent === HIDDEN || OWN.has(name)) { core.provide(PARENT, HIDDEN); return next(p); }
    const n = parent.counts.get(name) ?? 0;
    parent.counts.set(name, n + 1);
    const id = ++instSeq, key = `${parent.key}/${name}:${n}`;
    core.provide(PARENT, { id, key, counts: new Map() });
    instances.set(id, { id, parent: parent.id, name, key, roots: () => [], written: writtenOf(p) });
    core.onCleanup(() => { instances.delete(id); treeChanged() });
    treeChanged();
    const extra = instProps[key];
    // an instance that throws while drawing (IconButton without its label, before the Properties' values arrive) is
    // not on screen and its cleanup never runs: it leaves the Hierarchy here, or every such draw would stay listed
    // the common props (m:color, m:tip…) and sx given from Properties (to this instance, or to its kind as m:parts) are no
    // props of the component: they are applied to what it draws, as the compiler does for the ones written in code
    // the plain props live (liveProps: a new Properties value reaches the instance without a redraw); the common ones
    // (m:…, and sx when Properties gave it) as they were when the cell was drawn, applied around what it draws
    const common: Record<string, unknown> = {};
    // (an m: prop the instance already carries, from its kind's m:parts, too; sx only when Properties gave it: one
    // written in code is the compiler's already)
    for (const k of Object.keys(p)) if (k.startsWith("m:")) common[k.slice(2)] = (p as Props)[k];
    const given: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(resolve(extra ?? {}))) if (isCommon(k)) common[k === "sx" ? k : k.slice(2)] = given[k === "sx" ? k : k.slice(2)] = v;
    const clean = liveProps(p, key);
    const set = (m: Record<string, unknown>): Record<string, unknown> => Object.fromEntries(Object.entries(m).filter(([, v]) => v !== undefined && v !== ""));
    try { const out = next(clean); return Object.keys(common).length ? afterCode(mProps(out, set(common)), set(given)) : out; }
    catch (e) { instances.delete(id); treeChanged(); throw e; }
  },
  setup: (ctx) => { const inst = instances.get(core.useContext(PARENT).id); if (inst && inst.name === ctx.info.name) inst.roots = ctx.roots; },
});
/** Registers the recorder (again after a run clears the code's extensions), with March's components named: the
 * bundle's function names are shortened. A test that reads the path turns on an owner per instance. */
const watchTree = (): void => {
  core.extensions.name(ui as Record<string, unknown>);
  // the components outside the ui barrel (march/components/<folder>, march/landing, march/charts) are named too: else
  // the Hierarchy shows their minified names and Properties never reaches their instances
  for (const [k, m] of Object.entries(MODULES)) if (k.startsWith("march/components/") || k === "march/landing" || k === "march/charts" || k === "march/table" || k === "march/led") core.extensions.name(m as Record<string, unknown>);
  core.extend({ test: (_c: unknown, _i: unknown, path: readonly unknown[]) => path.length >= 0 }, HIERARCHY);
};
watchTree();
/** Called when instances come or go (once per change, after it). */
export function onTree(cb: () => void): void { treeCb = cb; }
/** The instances on screen now, in the order they were made: name, the root element's id and its text. */
export function componentTree(): TreeItem[] {
  const all = [...instances.values()];
  // every instance's root: a parent's text leaves out what its child instances show (a Row of Buttons has no text of
  // its own; the Buttons' words are on their own rows)
  const roots = new Set<Node>(all.map((x) => x.roots()[0]).filter((el): el is Element => !!el));
  const ownText = (el: Element): string => {
    let out = "";
    const walk = (n: Node): void => {
      for (let c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType === 3) out += ` ${c.nodeValue ?? ""}`;
        else if (c.nodeType === 1 && !roots.has(c)) walk(c);
        if (out.length > 200) return;
      }
    };
    walk(el);
    return out.replace(/\s+/g, " ").trim().slice(0, 60);
  };
  // two instances on one root (a Row whose first box is its first Button's): the text is the inner one's (made later)
  const inner = new Map<Node, number>();
  for (const x of all) { const el = x.roots()[0]; if (el && (inner.get(el) ?? -1) < x.id) inner.set(el, x.id); }
  return all.map((x) => {
    const el = x.roots()[0];
    return { id: x.id, parent: x.parent, name: x.name, key: x.key, elId: el?.id ?? "", text: el && inner.get(el) === x.id ? ownText(el) : "", ...(x.written && Object.keys(x.written).length ? { written: x.written } : {}) };
  });
}
/** The instance an element of the preview belongs to: the nearest one whose root holds it (of two with the same root,
 * the inner one, made later); 0 for none. */
export function instanceAt(node: Node | null): number {
  const byRoot = new Map<Element, number>();
  for (const x of instances.values()) { const el = x.roots()[0]; if (el) byRoot.set(el, x.id); }
  for (let n: Node | null = node; n; n = n.parentNode) { const id = n instanceof Element ? byRoot.get(n) : undefined; if (id) return id; }
  return 0;
}
/** Props for single instances, by key (the Hierarchy's choice in Properties): the preview is drawn again with them. */
/** A value as text for comparing props: a function by its source (JSON drops functions, so a changed `format` was lost). */
const propSig = (v: unknown): string | undefined =>
  JSON.stringify(v, (_k, x: unknown) => (typeof x === "function" ? `ƒ${String(x)}` : x));
export function setInstanceProps(map: Record<string, Props>): void {
  if (propSig(map) === propSig(instProps)) return;
  const redraw = propSig(commonOf(map)) !== propSig(commonOf(instProps));
  const before = instProps;
  instProps = map;
  if (redraw) { instLive.set(map); setProps(lastProps, lastParts); return; }
  // plain props reach the instances live (their animation runs). A prop a component reads only once, when it is made
  // (a Gauge's variant), changes nothing there: when the changed instances' elements did not change within two frames,
  // the cell is drawn again, as before
  const changed = Object.keys({ ...before, ...map }).filter((k) => propSig(before[k]) !== propSig(map[k]));
  const roots = [...instances.values()].filter((x) => changed.includes(x.key)).flatMap((x) => x.roots());
  let moved = !roots.length;
  const mo = roots.length && typeof MutationObserver === "function" ? new MutationObserver(() => { moved = true; }) : null;
  for (const el of roots) mo?.observe(el, { subtree: true, childList: true, attributes: true, characterData: true });
  instLive.set(map);
  const settle = (): void => { mo?.disconnect(); if (!moved) setProps(lastProps, lastParts, true); };
  if (!mo) { if (!moved) setProps(lastProps, lastParts, true); return; }
  requestAnimationFrame(() => requestAnimationFrame(settle));
}
/** Points at an instance in the preview: its root element flashes and comes into view. */
export function highlight(id: number): void {
  const el = instances.get(id)?.roots()[0] as HTMLElement | undefined;
  if (!el) return;
  el.scrollIntoView({ block: "nearest", inline: "nearest" });
  el.setAttribute("data-ide-hl", "");
  setTimeout(() => el.removeAttribute("data-ide-hl"), 900);
}

/** The untrack of this runtime's March (the debugger reads the code's values without subscribing to them). */
export const untrack = core.untrack;
/** Remove what the last run rendered. */
let toastStop: (() => void) | null = null;
export function stop(): void {
  dataStop?.(); dataStop = null;
  // the preview's toasts go with it
  ui.toast.clear(); toastStop?.(); toastStop = null;
  if (!last) return;
  for (const cell of last.cells.values()) cell.dispose();
  URL.revokeObjectURL(last.url);
  last = null;
}

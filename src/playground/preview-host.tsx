// MarchIDE's preview frame, one module for every workspace (layout: component, layout: project, the example IDE on the
// site's pages): the frame (playground/preview.html) and its runtime, and the frame tests run in. Only this file
// creates preview frames (test/preview-host.test.js guards it): a workspace asks for a host and gets the same preview.
// The toolbar, the Console and the run-error box the IDE layouts show around it are preview-tools.tsx (the pages' small
// example IDE does not carry them).
//
//   const host = createPreviewHost({ title: "Önizleme", onReady: (r, root) => … })
//   <div ref={host.attach} />            // the frame goes in the preview panel's box
//   const r = await host.runtime()       // waits for the frame (off screen when no panel shows it yet)
import { signal, untrack, onCleanup } from "march";
import { appUrl } from "march/base";
import type { ConsoleEvent, Probe, TestResult } from "./preview-runtime.ts";
import { idle } from "./idle.ts";

type Parts = Record<string, Record<string, unknown>>;
/** What the frame's runtime offers (preview-runtime.ts, reached through the frame's window). */
export type Runtime = {
  loadTheme(id: string): Promise<boolean>;
  extensionInfo(names: readonly string[]): never;
  setHost(host: { instrument?: (files: Record<string, string>) => Promise<{ files: Record<string, string>; metas: unknown[] }> }): void;
  untrack<T>(fn: () => T): T;
  evaluate(line: string, scope?: Record<string, unknown>): Promise<unknown>;
  run(code: string, el: HTMLElement, props?: Record<string, Record<string, unknown>>, parts?: Record<string, Parts>): Promise<string[]>;
  runApp(code: string, el: HTMLElement): Promise<string>;
  setProps(props: Record<string, Record<string, unknown>>, parts?: Record<string, Parts>): void;
  stop(): void;
  onData(cb: (values: Record<string, unknown>) => void): void;
  setData(name: string, value: unknown): void;
  setLanguage(code: string | null, dict: Record<string, string> | null): void;
  onTree(cb: () => void): void;
  onConsole(cb: (e: ConsoleEvent) => void): void;
  sourceAt(node: Node | null): { file: string; line: number } | null;
  onProbes(cb: (p: Probe[], dom: [string, number][]) => void, root: Element): void;
  resetProbes(): void;
  runTests(code: string): Promise<TestResult[]>;
  elementsAt(root: Element, file: string, line: number): Element[];
  componentTree(): never[];
  highlight(id: number): void;
  instanceAt(node: Node | null): number;
  setInstanceProps(map: Record<string, Record<string, unknown>>): void;
  setProbe(id: number, value: unknown): boolean;
};

// ------------------------------------------------------------------------------------------------------- frames

/** A new preview frame (playground/preview.html): the only place that makes one. */
function makeFrame(title: string, allow: string): HTMLIFrameElement {
  const f = document.createElement("iframe");
  f.className = "sc-pv-frame";
  f.title = title;
  // the audio examples may ask for the microphone, a project the camera (opt-in, from the example's own button)
  f.allow = allow;
  f.src = appUrl("playground/preview.html");
  return f;
}
/** A frame's runtime once it is there (window.__marchRuntime: preview-frame.ts sets it when everything has loaded); null
 * when the frame is no longer wanted meanwhile. */
async function runtimeIn(f: HTMLIFrameElement, wanted: () => boolean): Promise<{ r: Runtime; root: HTMLElement } | null> {
  for (;;) {
    if (!wanted()) return null;
    const win = f.contentWindow as (Window & { __marchRuntime?: Runtime }) | null;
    const root = win?.document.querySelector<HTMLElement>(".sc-pv-root");
    if (win?.__marchRuntime && root) return { r: win.__marchRuntime, root };
    await new Promise((res) => setTimeout(res, 40));
  }
}
/** A box for a frame nobody looks at: fixed off screen (March skips the motion of what is off screen, so a list's
 * leaving rows are gone at once, as the tests expect). */
export function hiddenBox(w: number, h: number): HTMLElement {
  const box = document.body.appendChild(document.createElement("div"));
  // (not inert: a test moves the focus inside its frame)
  box.setAttribute("aria-hidden", "true");
  for (const [k, v] of [["position", "fixed"], ["inset-block-start", "0"], ["inset-inline-start", "-10000px"], ["inline-size", `${w}px`], ["block-size", `${h}px`], ["opacity", "0"], ["pointer-events", "none"], ["z-index", "-1"], ["overflow", "hidden"]] as const) box.style.setProperty(k, v);
  return box;
}

export interface PreviewHostOptions {
  /** The frame's accessible name. */
  title: string;
  /** Its Permissions-Policy allow list (default "microphone"). */
  allow?: string;
  /** A new runtime is ready (the first frame, or after a reload / move): listen to it here. */
  onReady?: (r: Runtime, root: HTMLElement) => void;
  /** The frame loaded again (moved in the page: the browser reloads a moved frame): draw the last code again. */
  onReload?: () => void;
  /** Without a preview panel, the runtime comes up in a frame off screen after this many ms (default 3000; false: wait). */
  offscreen?: number | false;
  /** Wait for a free moment before the first frame's runtime (default 800 ms; 0: at once). */
  idle?: number;
}
export interface PreviewHost {
  /** Puts the frame in a box (the preview panel's): a new frame when it is elsewhere. Use as a `ref`. */
  attach(box: HTMLElement): void;
  /** The runtime once the frame is ready. */
  runtime(): Promise<Runtime>;
  /** The runtime when it is ready, else null. */
  now(): Runtime | null;
  /** The runtime on its way or ready, without starting a frame (null before the first `runtime()`). */
  pending(): Promise<Runtime> | null;
  /** The frame's root where the runtime draws (a signal: listeners follow a new frame). */
  root: () => HTMLElement | null;
  frame(): HTMLIFrameElement | null;
  /** What a capture takes: the preview stage around the frame. */
  box(): Element | null;
  /** A fresh frame in the same place (the code is drawn again through onReload). */
  reload(): void;
  dispose(): void;
}

/** A preview: its frame (in the panel's box, or off screen), its runtime, its look following the preview toolbar. */
export function createPreviewHost(o: PreviewHostOptions): PreviewHost {
  let frame: HTMLIFrameElement | null = null, frameWait: ((f: HTMLIFrameElement) => void) | null = null;
  let offBox: HTMLElement | null = null;
  let runtime: Promise<Runtime> | null = null, current: Runtime | null = null;
  const root = signal<HTMLElement | null>(null);
  let lookWatch: MutationObserver | null = null;
  const drop = (): void => { runtime = null; current = null; root.set(null); };
  const place = (box: HTMLElement): void => {
    const old = frame, f = makeFrame(o.title, o.allow ?? "microphone");
    frame = f;
    drop();
    let loads = 0;
    // loaded again (moved in the page): a new runtime, the last preview drawn again
    f.addEventListener("load", () => { if (frame !== f || ++loads === 1) return; drop(); o.onReload?.(); });
    box.append(f);
    old?.remove();
    if (old && offBox && !offBox.contains(f)) { offBox.remove(); offBox = null; }
    frameWait?.(f); frameWait = null;
    if (old) o.onReload?.();
  };
  // the frame's look follows the preview toolbar (AppPreview's stage: data-m-theme, data-theme; its accent box:
  // data-m-accent) over the page's own (its <html>: theme, mode, accent, language)
  const syncLook = (): void => {
    const f = frame, html = f?.contentDocument?.documentElement, r = current;
    if (!f || !html || !r) return;
    const page = document.documentElement, stage = f.closest(".m-app-pv-stage"), accentBox = f.closest(".m-app-pv-accent");
    const want: Record<string, string> = {};
    for (const a of page.attributes) if (a.name.startsWith("data-") || a.name === "lang" || a.name === "dir") want[a.name] = a.value;
    for (const k of ["data-m-theme", "data-theme"]) { const v = stage?.getAttribute(k); if (v) want[k] = v; }
    const accent = accentBox?.getAttribute("data-m-accent");
    if (accent) want["data-m-accent"] = accent;
    for (const a of [...html.attributes]) if (!(a.name in want)) html.removeAttribute(a.name);
    for (const [k, v] of Object.entries(want)) if (html.getAttribute(k) !== v) html.setAttribute(k, v);
    // what the page sets inline on its <html> (a custom accent's colours): through the CSSOM (the CSP refuses style="")
    if (html.style.cssText !== page.style.cssText) html.style.cssText = page.style.cssText;
    if (want["data-m-theme"]) void r.loadTheme(want["data-m-theme"]);
    lookWatch?.disconnect();
    lookWatch = new MutationObserver(syncLook);
    for (const el of [page, stage, accentBox]) if (el) lookWatch.observe(el, { attributes: true });
  };
  const load = (): Promise<Runtime> => (runtime ??= (async () => {
    // a big module: fetched and run in a free moment, not in the middle of the page's first paints
    if (o.idle !== 0) await idle(o.idle ?? 800);
    for (;;) {
      let f = frame;
      if (!f) {
        // no preview panel yet: a moment for it, else the box off screen
        const t = o.offscreen === false ? undefined : setTimeout(() => { if (frame) return; offBox = hiddenBox(800, 600); place(offBox); }, o.offscreen ?? 3000);
        f = await new Promise<HTMLIFrameElement>((res) => { frameWait = res; });
        clearTimeout(t);
      }
      const got = await runtimeIn(f, () => frame === f);
      if (!got) continue;
      current = got.r;
      root.set(got.root);
      // the page's shortcuts (Ctrl+K, Ctrl+S, Ctrl+P, F5…) while the focus is in the preview: the frame's keys go to the
      // page too (the preview's own handler first: one that took the key keeps it)
      got.root.ownerDocument.addEventListener("keydown", (e) => {
        if (e.defaultPrevented || !(e.ctrlKey || e.metaKey || /^F\d{1,2}$/.test(e.key))) return;
        const copy = new KeyboardEvent("keydown", { key: e.key, code: e.code, ctrlKey: e.ctrlKey, metaKey: e.metaKey, altKey: e.altKey, shiftKey: e.shiftKey, repeat: e.repeat, bubbles: true, cancelable: true });
        if (!document.dispatchEvent(copy)) e.preventDefault();
      });
      o.onReady?.(got.r, got.root);
      syncLook();
      return got.r;
    }
  })());
  return {
    attach: (box) => { if (!frame || !box.contains(frame)) place(box); },
    runtime: load,
    now: () => current,
    pending: () => runtime,
    root,
    frame: () => frame,
    box: () => frame?.closest(".m-app-pv-stage") ?? frame,
    reload: () => { const box = frame?.parentElement; if (box) place(box); },
    dispose: () => { lookWatch?.disconnect(); current?.stop(); frame?.remove(); offBox?.remove(); frame = null; drop(); },
  };
}

/** The frame tests run in: their own, at a desktop's size, off screen; what they see never depends on the preview
 * panel's width or device, and they never touch the preview. Its console events go to `onConsole`. */
export function createTestRuntime(onConsole?: (e: ConsoleEvent) => void): () => Promise<Runtime> {
  let f: HTMLIFrameElement | null = null, p: Promise<Runtime> | null = null;
  const load = (): Promise<Runtime> => {
    if (p && f?.isConnected) return p;
    f?.parentElement?.remove();
    const frame = makeFrame("Testler", "microphone");
    frame.tabIndex = -1;
    hiddenBox(1280, 800).append(frame);
    f = frame;
    return (p = (async () => {
      const got = await runtimeIn(frame, () => f === frame);
      if (!got) return load();
      if (onConsole) got.r.onConsole(onConsole);
      return got.r;
    })());
  };
  return load;
}

export { untrack };

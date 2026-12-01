// MarchIDE's preview, one module for every workspace (layout: component, layout: project, the example IDE): the frame
// (playground/preview.html) and its runtime, the frame tests run in, the preview toolbar and its capture buttons, the
// Console and the run-error box. Only this file creates preview frames (test/preview-host.test.js guards it): a
// workspace asks for a host and gets the same preview, the same toolbar and the same Console as every other one.
//
//   const host = createPreviewHost({ title: "Önizleme", onReady: (r, root) => … })
//   <div ref={host.attach} />            // the frame goes in the preview panel's box
//   const r = await host.runtime()       // waits for the frame (off screen when no panel shows it yet)
import { signal, untrack, onCleanup, t } from "march";
import { appUrl } from "march/base";
import { IconButton, Button, Segmented, Terminal, type TerminalApi } from "march/ui";
import { x as xIcon, image, video, globe, history } from "march/icons";
import type { ConsoleEvent, Probe, TestResult } from "./preview-runtime.ts";
import { parseSourceMap, originalAt, blobFrames, type SourceMap } from "./source-map.ts";
import { capturePicture, startRecording } from "./capture.ts";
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

// ------------------------------------------------------------------------------------------------------- toolbar

/** The preview toolbar every workspace shows (AppPreview's pickers): theme, accent, light / dark, language, full screen,
 * device frames and sizes, network speed. One definition: the component and the project preview have the same set. */
export const PREVIEW_TOOLBAR = { theme: true, accent: true, mode: true, language: true, fullscreen: true, device: true, network: true } as const;
/** The preview runs in its frame: the device values and the network speed apply to the frame's calls only, never to the
 * page around it (the frame counts itself in while it calls: __marchPreviewCall, preview-share.ts). */
export const previewScope = (): boolean => ((globalThis as { __marchPreviewCall?: number }).__marchPreviewCall ?? 0) > 0;

/** The capture buttons of the preview toolbar: a picture (PNG) and a recording (WebM) of the preview; the browser asks
 * to share the tab first, the file is saved, nothing is sent. */
export function CaptureTools(props: { host: PreviewHost; name: () => string; say: (text: string, tone?: Tone) => void }) {
  const recording = signal<{ stop(): void } | null>(null);
  const snap = async (): Promise<void> => {
    const el = props.host.box(); if (!el) return;
    if (!(await capturePicture(el, `${props.name()}-onizleme`))) props.say(t`Ekran görüntüsü alınamadı (sekmeyi paylaşmaya izin verilmedi ya da tarayıcı desteklemiyor)`, "warn");
  };
  const toggle = async (): Promise<void> => {
    const cur = recording.peek();
    if (cur) { cur.stop(); return; }
    const el = props.host.box(); if (!el) return;
    const r = await startRecording(el, `${props.name()}-kayit`, () => recording.set(null));
    if (r) { recording.set(r); props.say(t`⏺ Önizleme kaydediliyor: durdurmak için kayıt düğmesine bas`, "info"); }
    else props.say(t`Kayıt başlatılamadı (sekmeyi paylaşmaya izin verilmedi ya da tarayıcı desteklemiyor)`, "warn");
  };
  onCleanup(() => recording.peek()?.stop());
  return <>
    <IconButton icon={image} size="sm" variant="ghost" label="Önizlemenin ekran görüntüsü (PNG)" onClick={() => void snap()} />
    <IconButton icon={video} size="sm" variant={() => (recording() ? "primary" : "ghost")} pressed={() => !!recording()} label={() => (recording() ? t`Kaydı durdur ve kaydet (WebM)` : t`Önizlemeyi kaydet (WebM)`)} onClick={() => void toggle()} />
  </>;
}

// ------------------------------------------------------------------------------------------------------- console

export type Tone = "success" | "warn" | "error" | "info" | "muted";
const CONSOLE_TONE: Record<string, Tone | undefined> = { log: undefined, debug: "muted", info: "info", warn: "warn", error: "error" };
export const stamp = (): string => new Date().toLocaleTimeString("tr-TR", { hour12: false });
/** An Error, also one of the frame's (another realm: instanceof Error is false for it). */
export const isError = (v: unknown): v is Error => v instanceof Error || (!!v && typeof v === "object" && typeof (v as Error).message === "string" && typeof (v as Error).name === "string" && "stack" in v);
/** A DOM node, also one of the frame's. */
export const isNode = (v: unknown): v is Node => !!v && typeof v === "object" && typeof (v as Node).nodeType === "number" && typeof (v as Node).nodeName === "string";
/** A console call's argument as the Console writes it: a text as it is, an error with its message, the rest as JSON. */
export const consoleText = (v: unknown): string => {
  if (typeof v === "string") return v;
  if (isError(v)) return `${v.name}: ${v.message}`;
  if (typeof v === "function") return `ƒ ${v.name || "anonim"}()`;
  if (isNode(v)) return `<${(v as Element).tagName?.toLowerCase() ?? v.nodeName}>`;
  try { const j = JSON.stringify(v, (_k, x) => (typeof x === "bigint" ? `${x}n` : x)); return j === undefined ? String(v) : j.length > 500 ? `${j.slice(0, 499)}…` : j; } catch { return String(v); }
};
/** console.table's data as a table: a row per item (an array's index, an object's key), a column per key (or "Değer"). */
function consoleTable(data: unknown, only?: readonly string[]): HTMLElement {
  const rows: [string, unknown][] = Array.isArray(data) ? data.map((v, i) => [String(i), v]) : data && typeof data === "object" ? Object.entries(data as Record<string, unknown>) : [["0", data]];
  const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
  const keys = only ?? [...new Set(rows.flatMap(([, v]) => (isObj(v) ? Object.keys(v) : Array.isArray(v) ? v.map((_, i) => String(i)) : [])))];
  const plain = rows.some(([, v]) => !isObj(v) && !Array.isArray(v));
  const cell = (v: unknown, k: string): string => (isObj(v) || Array.isArray(v) ? (k in (v as object) ? consoleText((v as Record<string, unknown>)[k]) : "") : "");
  return (<table class="sc-console-table">
    <thead><tr><th>(indeks)</th>{keys.map((k) => <th>{k}</th>)}{plain ? <th>Değer</th> : null}</tr></thead>
    <tbody>{rows.slice(0, 200).map(([i, v]) => <tr><th>{i}</th>{keys.map((k) => <td>{cell(v, k)}</td>)}{plain ? <td>{isObj(v) || Array.isArray(v) ? "" : consoleText(v)}</td> : null}</tr>)}</tbody>
  </table>) as HTMLElement;
}
export interface IdeConsole {
  /** A line (a tone colours it); lines written before the panel is drawn wait for it. */
  print(text: string, tone?: Tone): void;
  /** A node (a table). */
  printNode(node: unknown): void;
  /** One console event of the preview's code: a line indented by its group, a table, a clear; an uncaught error also
   * goes to `onUncaught` (the run-error box). */
  show(e: ConsoleEvent): void;
  clear(): void;
  /** The panel: the Console's read-only terminal, your `tools` under it and an optional `side` view over it. */
  Panel(props: { tools?: unknown; side?: () => unknown; class?: string }): unknown;
}
/** The Console of a workspace: the build's steps and the preview code's console, the same in every layout. */
export function createConsole(o: { onUncaught?: (err: unknown) => void } = {}): IdeConsole {
  let api: TerminalApi | null = null;
  const waiting: [unknown, Parameters<TerminalApi["print"]>[1]][] = [];
  const out = (text: unknown, opts?: Parameters<TerminalApi["print"]>[1]): void => { if (api) api.print(text, opts); else { waiting.push([text, opts]); if (waiting.length > 500) waiting.shift(); } };
  const c: IdeConsole = {
    print: (text, tone) => out(text, { tone }),
    printNode: (node) => out(node, {}),
    clear: () => api?.clear(),
    show: (e) => {
      if (e.kind === "clear") { api?.clear(); c.print(`[${stamp()}] ` + t`Konsol temizlendi (console.clear)`, "muted"); return; }
      if (e.kind === "error" && e.uncaught) o.onUncaught?.(e.args[0]);
      const pad = "  ".repeat(e.depth);
      if (e.kind === "table") { c.print(`${pad}[${stamp()}] console.table`, "muted"); c.printNode(consoleTable(e.data, e.columns)); return; }
      c.print(`${pad}[${stamp()}] ${e.args.map(consoleText).join(" ")}`.replace(/\n/g, `\n${pad}`), CONSOLE_TONE[e.kind]);
    },
    Panel: (p) => <div class={() => ["sc-console-box", p.side?.() ? "is-langs" : "", p.class ?? ""].filter(Boolean).join(" ")}>
      <Terminal readonly scheme="dark" height="100%" label="Derleme çıktısı" class="sc-console"
        ref={(a: TerminalApi) => { api = a; for (const [t, opts] of waiting.splice(0)) a.print(t, opts); }} />
      {() => { const s = p.side?.(); return s ? <div class="sc-console-langs">{s}</div> : null; }}
      {p.tools ? <div class="sc-console-tools">{p.tools}</div> : null}
    </div>,
  };
  return c;
}

/** The Console's tools, the same in every workspace: the build's kind (Debug keeps source places and names for the
 * tools; Release is what an app ships), the last build's languages over the output (the globe), and the last build's
 * files ("Son derlemeyi göster"). */
export function ConsoleTools(p: { mode: () => "debug" | "release"; setMode: (m: "debug" | "release") => void; langs: () => boolean; toggleLangs: () => void; hasBuild: () => boolean; showOutput: () => void }) {
  return <>
    <Segmented size="sm" class="sc-build-mode" aria-label="Derleme türü" value={p.mode()} onChange={(v: unknown) => p.setMode(v === "release" ? "release" : "debug")}
      options={[{ value: "debug", label: "Debug", hint: t`Kaynak yerleri ve adlar derlemede: Alt+tık, Tepki, hata satırları` }, { value: "release", label: "Release", hint: t`Dosya adı, kaynak yeri, hata ayıklama bilgisi yok; küçültülmüş` }]} />
    <IconButton icon={globe} size="sm" variant="raised" pressed={() => p.langs()} disabled={() => !p.hasBuild()}
      label={() => (p.langs() ? t`Derleme çıktısına dön` : t`Son derlemenin dilleri`)} onClick={p.toggleLangs} />
    <Button size="sm" variant="secondary" icon={history} class="sc-console-out" disabled={() => !p.hasBuild()} onClick={() => p.showOutput()}>Son derlemeyi göster</Button>
  </>;
}
/** The build's kind, kept in this browser under `key`. */
export function buildModeSignal(key: string) {
  const s = signal<"debug" | "release">((() => { try { return localStorage.getItem(key) === "release" ? "release" : "debug"; } catch { return "debug"; } })());
  return { mode: s, set: (m: "debug" | "release"): boolean => { if (m === s.peek()) return false; s.set(m); try { localStorage.setItem(key, m); } catch { /* private mode */ } return true; } };
}

// ------------------------------------------------------------------------------------------------------- run errors

export interface RunErrors {
  /** An error the preview's code threw (as it ran, or later: a handler, a promise): its message and the code's places
   * it came through, the bundle's stack mapped back by the build's source map. */
  show(err: unknown): void;
  clear(): void;
  /** The error shown now (an assistant's context reads it). */
  current(): { title: string; frames: { file: string; line: number; fn: string }[] } | null;
  /** The box over the preview (null while there is no error); a place opens its file at that line. */
  Box(): unknown;
}
export function createRunErrors(o: { map: () => string | undefined; has: (file: string) => boolean; go: (file: string, line: number) => void }): RunErrors {
  const err = signal<{ title: string; frames: { file: string; line: number; fn: string }[] } | null>(null);
  let mapFor: { src: string; map: SourceMap | null } | null = null;
  return {
    show(e) {
      const src = o.map();
      if (src && mapFor?.src !== src) mapFor = { src, map: parseSourceMap(src) };
      const sm = src ? mapFor?.map ?? null : null, seen = new Set<string>();
      const frames = blobFrames(String((e as Error | undefined)?.stack ?? "")).flatMap((f) => {
        const at = sm ? originalAt(sm, f.line, f.column) : null;
        const file = at?.source.replace(/^files:/, "");
        if (!at || !file || !o.has(file) || seen.has(`${file}:${at.line}`)) return [];
        seen.add(`${file}:${at.line}`);
        return [{ file, line: at.line, fn: f.fn }];
      }).slice(0, 6);
      err.set({ title: isError(e) ? `${e.name}: ${e.message}` : String(e), frames });
    },
    clear: () => err.set(null),
    current: () => err(),
    Box: () => {
      const v = err();
      if (!v) return null;
      return <div class="sc-pv-error" role="alert">
        <div class="sc-pv-error-head"><b>Çalışma hatası</b><IconButton icon={xIcon} size="sm" variant="ghost" label="Kapat" onClick={() => err.set(null)} /></div>
        <pre class="sc-pv-error-msg">{v.title}</pre>
        {v.frames.length
          ? <ul class="sc-pv-error-frames">{v.frames.map((f) => <li><button type="button" on:click={() => o.go(f.file, f.line)}>
              <span class="sc-pv-error-at">{`${f.file}:${f.line}`}</span>{f.fn ? <span class="m-muted">{f.fn}</span> : null}
            </button></li>)}</ul>
          : <p class="m-muted">Hatanın kodda geçtiği yer bulunamadı; ayrıntı Konsol'da.</p>}
      </div>;
    },
  };
}
export { untrack };

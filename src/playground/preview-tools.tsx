// What MarchIDE's IDE layouts (layout: component, layout: project) show around the preview frame (preview-host.tsx):
// the preview toolbar's set and its capture buttons, the Console, the Console's tools (Debug / Release, languages,
// the last build) and the run-error box. One definition: both layouts show the same (test/preview-host.test.js).
import { signal, untrack, onCleanup } from "march";
import { IconButton, Button, Segmented, Terminal, type TerminalApi } from "march/ui";
import { x as xIcon, image, video, globe, history } from "march/icons";
import type { ConsoleEvent } from "./preview-runtime.ts";
import type { PreviewHost } from "./preview-host.tsx";
import { parseSourceMap, originalAt, blobFrames, type SourceMap } from "./source-map.ts";
import { capturePicture, startRecording } from "./capture.ts";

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
    if (!(await capturePicture(el, `${props.name()}-onizleme`))) props.say("Ekran görüntüsü alınamadı (sekmeyi paylaşmaya izin verilmedi ya da tarayıcı desteklemiyor)", "warn");
  };
  const toggle = async (): Promise<void> => {
    const cur = recording.peek();
    if (cur) { cur.stop(); return; }
    const el = props.host.box(); if (!el) return;
    const r = await startRecording(el, `${props.name()}-kayit`, () => recording.set(null));
    if (r) { recording.set(r); props.say("⏺ Önizleme kaydediliyor: durdurmak için kayıt düğmesine bas", "info"); }
    else props.say("Kayıt başlatılamadı (sekmeyi paylaşmaya izin verilmedi ya da tarayıcı desteklemiyor)", "warn");
  };
  onCleanup(() => recording.peek()?.stop());
  return <>
    <IconButton icon={image} size="sm" variant="ghost" label="Önizlemenin ekran görüntüsü (PNG)" onClick={() => void snap()} />
    <IconButton icon={video} size="sm" variant={() => (recording() ? "primary" : "ghost")} pressed={() => !!recording()} label={() => (recording() ? "Kaydı durdur ve kaydet (WebM)" : "Önizlemeyi kaydet (WebM)")} onClick={() => void toggle()} />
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
      if (e.kind === "clear") { api?.clear(); c.print(`[${stamp()}] Konsol temizlendi (console.clear)`, "muted"); return; }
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
      options={[{ value: "debug", label: "Debug", hint: "Kaynak yerleri ve adlar derlemede: Alt+tık, Tepki, hata satırları" }, { value: "release", label: "Release", hint: "Dosya adı, kaynak yeri, hata ayıklama bilgisi yok; küçültülmüş" }]} />
    <IconButton icon={globe} size="sm" variant="raised" pressed={() => p.langs()} disabled={() => !p.hasBuild()}
      label={() => (p.langs() ? "Derleme çıktısına dön" : "Son derlemenin dilleri")} onClick={p.toggleLangs} />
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

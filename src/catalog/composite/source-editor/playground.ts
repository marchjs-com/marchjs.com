import { definePlayground } from "../../spec.ts";

// Every option here was checked in the browser: it changes the running editor at once (the engine's other options are
// reachable through `options`, see the docs). Engine options go into one `options` object, so the code under the stage
// is written by hand from the values (code below).
export interface Values {
  sample: string; height: string; wrap: boolean; lineNumbers: string; fontSize: number; lineHeight: number; tabSize: number;
  minimap: boolean; overviewRuler: boolean; statusBar: boolean; folding: boolean; indentGuides: boolean; activeIndentGuide: boolean;
  bracketColors: boolean; highlightActiveLine: boolean; renderWhitespace: string; dimComments: boolean; todoHighlights: boolean;
  colorSwatches: boolean; rulers: boolean; focusMode: boolean; caretStyle: string; caretBlink: string; renderer: string;
  keymapMode: string; direction: string; fontLigatures: boolean; screenReaderMode: boolean; motion: string; theme: string;
  color: string; readonly: boolean; disabled: boolean;
}

/** The engine options of the panel (key → the value that is the engine's default). */
export const ENGINE_DEFAULTS: Partial<Record<keyof Values, unknown>> = {
  wrap: true, lineNumbers: "on", fontSize: 14, lineHeight: 20, tabSize: 4, minimap: true, overviewRuler: true, statusBar: true,
  folding: true, indentGuides: true, activeIndentGuide: true, bracketColors: true, highlightActiveLine: true, renderWhitespace: "tabs",
  dimComments: true, todoHighlights: true, colorSwatches: true, focusMode: false, caretStyle: "line", caretBlink: "blink",
  renderer: "dom", keymapMode: "default", direction: "ltr", fontLigatures: false, screenReaderMode: false,
};

/** Own colours for the "theme" option (engine variables over the March theme). */
export const THEMES: Record<string, Record<string, string> | null> = {
  march: null,
  grape: { "--ce-keyword": "#c026d3", "--ce-func": "#7c3aed", "--ce-string": "#0d9488", "--ce-number": "#ea580c" },
};

/** The engine options the values ask for (only those that differ from the engine's defaults). */
export function engineOptions(v: Values): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  for (const [k, def] of Object.entries(ENGINE_DEFAULTS)) { const x = v[k as keyof Values]; if (x !== def) o[k] = x; }
  if (!v.rulers) o["rulers"] = []; // the engine's default is one ruler at 80
  return o;
}

const lit = (x: unknown): string => JSON.stringify(x);

export default definePlayground<Values>({
  options: [
    { key: "sample", label: "Dil (örnek)", default: "typescript", kind: "segmented", options: [{ value: "typescript", label: "TS" }, { value: "css", label: "CSS" }, { value: "markdown", label: "Markdown" }, { value: "json", label: "JSON" }, { value: "python", label: "Python" }] },
    { key: "height", label: "Yükseklik", default: "22rem", kind: "segmented", options: [{ value: "14rem", label: "kısa" }, { value: "22rem", label: "orta" }, { value: "32rem", label: "uzun" }] },
    { key: "theme", label: "Renkler", default: "march", kind: "segmented", options: [{ value: "march", label: "March teması" }, { value: "grape", label: "kendi renklerim" }] },
    { key: "color", label: "Vurgu (imleç, seçim)", default: "", options: [{ value: "", label: "vurgu" }, { value: "brand-blue", label: "mavi" }, { value: "brand-green", label: "yeşil" }, { value: "brand-purple", label: "mor" }] },
    { key: "wrap", label: "Satır sarma", default: true },
    { key: "lineNumbers", label: "Satır numaraları", default: "on", kind: "segmented", options: [{ value: "on", label: "açık" }, { value: "relative", label: "göreli" }, { value: "off", label: "kapalı" }] },
    { key: "fontSize", label: "Yazı boyutu", default: 14, kind: "segmented", options: [{ value: 12, label: "12" }, { value: 14, label: "14" }, { value: 16, label: "16" }, { value: 18, label: "18" }] },
    { key: "lineHeight", label: "Satır yüksekliği", default: 20, kind: "segmented", options: [{ value: 18, label: "18" }, { value: 20, label: "20" }, { value: 24, label: "24" }] },
    { key: "tabSize", label: "Sekme genişliği", default: 4, kind: "segmented", options: [{ value: 2, label: "2" }, { value: 4, label: "4" }, { value: 8, label: "8" }] },
    { key: "renderWhitespace", label: "Boşlukları göster", default: "tabs", kind: "segmented", options: [{ value: "none", label: "hiç" }, { value: "tabs", label: "sekmeler" }, { value: "all", label: "hepsi" }] },
    { key: "minimap", label: "Mini harita", default: true },
    { key: "overviewRuler", label: "Kaydırma işaretleri", default: true },
    { key: "statusBar", label: "Durum çubuğu", default: true },
    { key: "folding", label: "Katlama", default: true },
    { key: "indentGuides", label: "Girinti kılavuzları", default: true },
    { key: "activeIndentGuide", label: "Etkin blok kılavuzu", default: true, visibleWhen: (v) => v.indentGuides },
    { key: "bracketColors", label: "Parantez renkleri", default: true },
    { key: "highlightActiveLine", label: "Etkin satır", default: true },
    { key: "dimComments", label: "Yorumları soluklaştır", default: true },
    { key: "todoHighlights", label: "TODO / FIXME vurgusu", default: true },
    { key: "colorSwatches", label: "Renk örnekleri", default: true, visibleWhen: (v) => v.sample === "css" },
    { key: "rulers", label: "80. sütunda cetvel", default: true },
    { key: "focusMode", label: "Odak kipi (etkin blok dışı soluk)", default: false },
    { key: "caretStyle", label: "İmleç biçimi", default: "line", kind: "segmented", options: [{ value: "line", label: "çizgi" }, { value: "block", label: "blok" }, { value: "underline", label: "alt çizgi" }] },
    { key: "caretBlink", label: "İmleç yanıp sönme", default: "blink", kind: "chips", options: [{ value: "blink", label: "yanıp sön" }, { value: "smooth", label: "yumuşak" }, { value: "phase", label: "faz" }, { value: "expand", label: "genişle" }, { value: "solid", label: "sabit" }] },
    { key: "keymapMode", label: "Tuş düzeni", default: "default", kind: "segmented", options: [{ value: "default", label: "standart" }, { value: "vim", label: "Vim" }, { value: "emacs", label: "Emacs" }] },
    { key: "renderer", label: "Çizici", default: "dom", kind: "segmented", options: [{ value: "dom", label: "DOM" }, { value: "canvas", label: "Canvas" }, { value: "webgl", label: "WebGL" }] },
    { key: "direction", label: "Belge yönü", default: "ltr", kind: "segmented", options: [{ value: "ltr", label: "soldan sağa" }, { value: "rtl", label: "sağdan sola" }] },
    { key: "fontLigatures", label: "Yazı tipi bağlamaları", default: false },
    { key: "screenReaderMode", label: "Ekran okuyucu kipi", default: false },
    { key: "motion", label: "Animasyonlar", default: "full", kind: "segmented", options: [{ value: "full", label: "tam" }, { value: "subtle", label: "hafif" }, { value: "none", label: "kapalı" }] },
    { key: "readonly", label: "Salt okunur", default: false },
    { key: "disabled", label: "Devre dışı", default: false },
  ],
  code: (v) => {
    const o = engineOptions(v);
    const opts = Object.keys(o).length ? `\n  options={{ ${Object.entries(o).map(([k, x]) => `${k}: ${lit(x)}`).join(", ")} }}` : "";
    const extra = [
      v.height !== "22rem" ? ` height="${v.height}"` : "",
      v.theme !== "march" ? ` theme={${JSON.stringify(THEMES[v.theme])}}` : "",
      v.motion !== "full" ? ` motion="${v.motion}"` : "",
      v.color ? ` m:color="${v.color}"` : "",
      v.readonly ? " readonly" : "", v.disabled ? " disabled" : "",
    ].join("");
    return `<SourceEditor bind:value={$code} language="${v.sample}"${extra}${opts} />`;
  },
});

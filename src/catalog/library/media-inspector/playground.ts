import { definePlayground } from "../../spec.ts";

interface Values { source: string; variant: string; inDebugger: boolean; fields: string; graphs: boolean; ranges: boolean; header: boolean; copy: boolean; motion: boolean; interval: number; ownLabels: boolean }

// the card's own texts (demo.tsx OWN), as an object literal
const OWN = { title: "Kare kare", bitrate: "Akış hızı", buffer: "Önde", fps: "Kare/sn", estimate: "yaklaşık", na: "—" };
const COMPACT = ["resolution", "bitrate", "fps", "buffer", "stalls"];

export default definePlayground<Values>({
  options: [
    // the stage's own switch: what the video plays (a recorded file, or the canvas's live stream)
    { key: "source", label: "Kaynak", default: "clip", options: [{ value: "clip", label: "kayıt (WebM dosyası)" }, { value: "live", label: "canlı akış" }], prop: false },
    { key: "inDebugger", label: "Debugger içinde (panels)", default: false, prop: false },
    { key: "variant", label: "Görünüm (variant)", default: "panel", options: [{ value: "panel", label: "panel" }, { value: "overlay", label: "videonun üstünde" }],
      visibleWhen: (v) => !v.inDebugger, toCode: { panel: null } },
    { key: "fields", label: "Karolar (fields)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "compact", label: "beş temel" }],
      toProp: (v) => (v === "compact" ? COMPACT : undefined), toCode: { all: null, compact: `{${JSON.stringify(COMPACT)}}` } },
    { key: "graphs", label: "Canlı grafikler (graphs)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
    { key: "ranges", label: "Arabellek çubuğu (ranges)", default: true },
    { key: "header", label: "Başlık ve kodek çipi (header)", default: true },
    { key: "copy", label: "JSON olarak kopyala (copy)", default: true, visibleWhen: (v) => v.header },
    { key: "interval", label: "Örnek aralığı (interval)", default: 250, options: [{ value: 250, label: "250 ms" }, { value: 500, label: "500 ms" }, { value: 1000, label: "1 sn" }],
      toCode: (v) => (v === 250 ? null : `{${v}}`) },
    { key: "motion", label: "Yuvarlanan sayılar, kayan grafikler (motion)", default: true },
    { key: "ownLabels", label: "Kendi metinlerim (labels)", default: false, prop: "labels", toCode: { true: `{${JSON.stringify(OWN)}}`, false: null } },
  ],
});

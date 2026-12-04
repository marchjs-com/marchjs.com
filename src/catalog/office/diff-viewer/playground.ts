import { definePlayground } from "../../spec.ts";

interface Values { source: string; view: string; review: boolean; wrap: boolean; ignoreWhitespace: boolean; granularity: string; minimap: boolean; lineNumbers: boolean; context: number; motion: string }

// MarchIDE: each option is a prop of the raw component (prop / toCode); "source" is the card's own (code or JSON versions)
export default definePlayground<Values>({
  options: [
    { key: "source", label: "Karşılaştırılan", default: "code", kind: "segmented", options: [{ value: "code", label: "kod" }, { value: "json", label: "JSON" }], prop: false },
    { key: "view", label: "Görünüm (view)", default: "split", kind: "segmented", options: [{ value: "split", label: "yan yana" }, { value: "inline", label: "tek sütun" }], toCode: { split: null } },
    { key: "review", label: "İnceleme (review)", default: false },
    { key: "granularity", label: "Satır içi vurgu (granularity)", default: "word", kind: "segmented", options: [{ value: "word", label: "kelime" }, { value: "char", label: "karakter" }, { value: "none", label: "yok" }], toCode: { word: null } },
    { key: "context", label: "Bağlam satırı (context)", default: 3, min: 0, max: 8, step: 1, toCode: (x) => (x === 3 ? null : `{${x}}`) },
    { key: "ignoreWhitespace", label: "Boşlukları yok say (ignoreWhitespace)", default: false },
    { key: "wrap", label: "Satır kaydır (wrap)", default: false },
    { key: "lineNumbers", label: "Satır numaraları (lineNumbers)", default: true, toCode: { false: "{false}" } },
    { key: "minimap", label: "Mini harita (minimap)", default: true, toCode: { false: "{false}" } },
    { key: "motion", label: "Animasyon (motion)", default: "on", kind: "segmented",
      options: [{ value: "on", label: "açık" }, { value: "soft", label: "yumuşak" }, { value: "off", label: "kapalı" }],
      toCode: { on: null, soft: '{{ duration: 520, easing: "out", stagger: 30 }}', off: "{false}" },
      toProp: (v) => (v === "off" ? false : v === "soft" ? { duration: 520, easing: "out", stagger: 30 } : true) },
  ],
});

import { definePlayground } from "../../spec.ts";

type V = { variant: string; max: number; count: string; warnAt: number; announce: boolean; motion: string }

export default definePlayground<V>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "ring", options: [{ value: "text", label: "120 / 280" }, { value: "ring", label: "halka" }], toCode: { text: null } },
    // max is required: the bare component in MarchIDE gets it with a sample text
    { key: "max", label: "Sınır (max)", default: 80, options: [40, 80, 140, 280], toCode: (v) => `{${v}}`, toProps: (v) => ({ max: v, value: "Kapadokya'da sabah balonlar havalandı 🎈" }) },
    { key: "count", label: "Ne sayılır (count)", default: "graphemes", options: [{ value: "graphemes", label: "harf" }, { value: "words", label: "sözcük" }, { value: "bytes", label: "bayt" }], toCode: { graphemes: null } },
    { key: "warnAt", label: "Uyarı eşiği (warnAt)", default: 0.9, min: 0.5, max: 0.95, step: 0.05, toCode: (v) => (v === 0.9 ? null : `{${v}}`) },
    { key: "announce", label: "Eşikte duyur (announce)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Nabız ve dolma (motion)", default: "pulse", options: [{ value: "pulse", label: "hareketli" }, { value: "none", label: "hareketsiz" }], toCode: { pulse: null, none: "{false}" },
      toProp: (v) => (v === "none" ? false : "pulse") },
  ],
  code: { props: { value: "{() => $post}" } },
});

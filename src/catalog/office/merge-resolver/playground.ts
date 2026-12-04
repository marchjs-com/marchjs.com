import { definePlayground } from "../../spec.ts";

interface Values { showBase: boolean; words: boolean; choices: string; toolbar: boolean; minimap: boolean; readonly: boolean; output: boolean; motion: string }

// MarchIDE: each option is a prop of the raw component (prop / toCode); "output" is the card's own (the merged text beside it)
export default definePlayground<Values>({
  options: [
    { key: "choices", label: "Seçenekler (choices)", default: "all", kind: "segmented", options: [{ value: "all", label: "hepsi" }, { value: "basic", label: "yalnız iki taraf" }],
      toCode: { all: null, basic: '{["ours","theirs"]}' }, toProp: (v) => (v === "basic" ? ["ours", "theirs"] : undefined) },
    { key: "showBase", label: "Ortak atayı göster (showBase)", default: false },
    { key: "words", label: "Değişen kelimeler (words)", default: true, toCode: { false: "{false}" } },
    { key: "toolbar", label: "Araç çubuğu (toolbar)", default: true, toCode: { false: "{false}" } },
    { key: "minimap", label: "Mini harita (minimap)", default: true, toCode: { false: "{false}" } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    { key: "output", label: "Birleşik metin", default: true, prop: false },
    { key: "motion", label: "Animasyon (motion)", default: "on", kind: "segmented",
      options: [{ value: "on", label: "açık" }, { value: "soft", label: "yumuşak" }, { value: "off", label: "kapalı" }],
      toCode: { on: null, soft: '{{ duration: 560, easing: "out" }}', off: "{false}" },
      toProp: (v) => (v === "off" ? false : v === "soft" ? { duration: 560, easing: "out" } : true) },
  ],
});

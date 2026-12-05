import { definePlayground } from "../../spec.ts";

interface Values { kind: string; color: string; roughness: number; passes: number; duration: number; motion: boolean }

export default definePlayground<Values>({
  options: [
    { key: "kind", label: "İşaret (kind)", default: "circle", options: [{ value: "underline", label: "alt çizgi" }, { value: "wavy", label: "dalgalı" }, { value: "circle", label: "daire" }, { value: "box", label: "kutu" }, { value: "marker", label: "fosforlu" }, { value: "strike", label: "üstü çizili" }, { value: "cross", label: "çarpı" }, { value: "bracket", label: "ayraç" }] },
    { key: "color", label: "Renk (color)", default: "accent", options: [{ value: "accent", label: "vurgu" }, { value: "danger", label: "kırmızı" }, { value: "success", label: "yeşil" }, { value: "brand-blue", label: "mavi" }, { value: "warning", label: "sarı" }],
      toCode: { accent: null }, toProp: (v) => (v === "accent" ? undefined : v) },
    { key: "roughness", label: "Titreme (roughness)", default: 50, min: 0, max: 100, step: 10, unit: "%", toProp: (v) => Number(v) / 100, toCode: (v) => (v === 50 ? null : `{${Number(v) / 100}}`) },
    { key: "passes", label: "Geçiş (passes)", default: 2, min: 1, max: 3, step: 1, toCode: (v) => `{${v}}` },
    { key: "duration", label: "Çizim süresi (duration)", default: 800, min: 300, max: 2000, step: 100, unit: " ms", toCode: (v) => (v === 800 ? null : `{${v}}`) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { children: "çok iyi" },
});

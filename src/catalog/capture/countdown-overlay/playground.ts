import { definePlayground } from "../../spec.ts";

interface Values { from: number; animation: string; label: string; ring: boolean; flash: boolean; interval: number; veil: boolean; motion: boolean }

export default definePlayground<Values>({
  stage: "fill",
  options: [
    { key: "from", label: "Başlangıç (vitrinde countdown'a verilir)", default: 3, options: [{ value: 3, label: "3" }, { value: 5, label: "5" }, { value: 10, label: "10" }], prop: false },
    { key: "animation", label: "Sayı girişi (animation)", default: "pop", options: [{ value: "pop", label: "zıpla" }, { value: "fade", label: "sol" }, { value: "flip", label: "çevir" }, { value: "none", label: "yok" }] },
    { key: "label", label: "Alt yazı (label)", default: "Gülümse!", kind: "text", toProp: (v) => (v || false), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "ring", label: "Boşalan halka (ring)", default: true },
    { key: "flash", label: "0'da flaş (flash)", default: true },
    { key: "interval", label: "Adım süresi (interval)", default: 1000, min: 400, max: 1600, step: 100, unit: "ms", toCode: (v) => (v === 1000 ? null : `{${v}}`) },
    { key: "veil", label: "Koyu tül (veil)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: (v) => (v ? null : "{false}") },
  ],
});

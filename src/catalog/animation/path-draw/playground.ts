import { definePlayground } from "../../spec.ts";

interface Values { drawing: string; stroke: string; width: number; fill: boolean; loop: boolean }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "drawing", label: "Çizim (paths)", default: "signature", prop: "paths", options: [{ value: "signature", label: "imza" }, { value: "route", label: "rota" }, { value: "heart", label: "kalp" }],
      toCode: () => "{[\"M10 50 C 40 10, 60 10, 70 50\"]}", toProp: (v) => (v === "heart" ? ["M50 80S10 56 10 30a20 20 0 0 1 40-6 20 20 0 0 1 40 6c0 26-40 50-40 50z"] : ["M10 50 C 40 10, 60 10, 70 50 S 90 80, 95 30"]) },
    { key: "stroke", label: "Renk (stroke)", default: "accent", options: [{ value: "accent", label: "vurgu" }, { value: "text", label: "metin" }, { value: "brand-orange", label: "turuncu" }, { value: "cat-3", label: "kategori 3" }], toCode: { text: null } },
    { key: "width", label: "Kalınlık (width)", default: 3, min: 1, max: 8, step: 0.5, toCode: (v) => (v === 2 ? null : `{${v}}`) },
    { key: "fill", label: "Dolgu (fill)", default: true, toCode: { true: "\"brand-pink\"", false: null }, toProp: (v) => (v ? "brand-pink" : undefined), visibleWhen: (v) => v.drawing === "heart" },
    { key: "loop", label: "Döngü (loop)", default: false, toCode: { true: "", false: null } },
  ],
});

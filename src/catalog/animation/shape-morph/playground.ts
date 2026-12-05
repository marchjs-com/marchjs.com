import { definePlayground } from "../../spec.ts";

interface Values { mode: string; content: string; interval: number; color: string }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "mode", label: "Kip (shapes / hover)", default: "cycle", prop: "hover", options: [{ value: "cycle", label: "döngü" }, { value: "hover", label: "üzerine gelince" }], toCode: { cycle: null, hover: "\"flower\"" }, toProp: (v) => (v === "hover" ? "flower" : undefined) },
    { key: "content", label: "İçerik (children)", default: "photo", prop: false, options: [{ value: "photo", label: "fotoğraf" }, { value: "color", label: "renk alanı" }] },
    { key: "interval", label: "Her şekilde kalış (interval)", default: 2200, min: 800, max: 5000, step: 200, unit: "ms", toCode: (v) => (v === 2200 ? null : `{${v}}`), visibleWhen: (v) => v.mode === "cycle" },
    { key: "color", label: "Renk (color)", default: "brand-purple", options: [{ value: "primary", label: "vurgu" }, { value: "brand-purple", label: "mor" }, { value: "brand-orange", label: "turuncu" }], toCode: { primary: null }, visibleWhen: (v) => v.content === "color" },
  ],
});

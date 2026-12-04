import { definePlayground } from "../../spec.ts";
import type { ZoomControlValues } from "./demo.tsx";

export default definePlayground<ZoomControlValues>({
  options: [
    { key: "levels", label: "Düzeyler (levels)", default: "pro", options: [{ value: "pro", label: ".5 · 1 · 2 · 5" }, { value: "simple", label: "1 · 2 · 3" }],
      toCode: { pro: "{[0.5, 1, 2, 5]}", simple: "{[1, 2, 3]}" }, toProps: (v) => ({ value: 1, levels: v === "simple" ? [1, 2, 3] : [0.5, 1, 2, 5] }) },
    { key: "max", label: "En çok (max)", default: 10, min: 3, max: 20, step: 1, unit: "×", toCode: (v) => (v === 10 ? null : `{${v}}`) },
    { key: "dial", label: "İnce ayar kadranı (dial)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

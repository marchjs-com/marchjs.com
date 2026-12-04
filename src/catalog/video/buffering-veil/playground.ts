import { definePlayground } from "../../spec.ts";
import type { BufferingVeilValues } from "./demo.tsx";

// every option writes a prop of BufferingVeil; the raw component in MarchIDE is active
export default definePlayground<BufferingVeilValues>({
  options: [
    { key: "variant", label: "Çizim (variant)", default: "liquid", kind: "segmented", options: [{ value: "liquid", label: "sıvı" }, { value: "ring", label: "halka" }, { value: "pulse", label: "nabız" }],
      toCode: { liquid: null }, toProps: (v) => ({ active: true, delay: 0, variant: v }) },
    { key: "dim", label: "Karartma (dim)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "delay", label: "Gecikme (delay, ms)", default: 0, min: 0, max: 1500, step: 100, unit: "ms", toCode: (v) => (v === 300 ? null : `{${v}}`) },
    { key: "label", label: "Söylenen metin (label)", default: "", kind: "text", toCode: (v) => (v ? `"${v}"` : null), toProp: (v) => (v || undefined) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

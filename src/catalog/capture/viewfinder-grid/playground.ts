import { definePlayground } from "../../spec.ts";
import type { ViewfinderGridValues } from "./demo.tsx";

export default definePlayground<ViewfinderGridValues>({
  options: [
    { key: "kind", label: "Tür (kind)", default: "thirds", options: [{ value: "thirds", label: "üçler" }, { value: "golden", label: "altın oran" }, { value: "square", label: "kare" }, { value: "crosshair", label: "artı" }, { value: "diagonal", label: "köşegen" }], toCode: { thirds: null } },
    { key: "opacity", label: "Belirginlik (opacity)", default: 55, min: 10, max: 100, step: 5, unit: "%", toProp: (v) => (v as number) / 100, toCode: (v) => (v === 55 ? null : `{${(v as number) / 100}}`) },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "beyaz" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-blue", label: "mavi" }, { value: "success", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

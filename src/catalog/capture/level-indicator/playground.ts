import { definePlayground } from "../../spec.ts";
import type { LevelIndicatorValues } from "./demo.tsx";

export default definePlayground<LevelIndicatorValues>({
  options: [
    { key: "source", label: "Kaynak (source)", default: "slider", options: [{ value: "slider", label: "kaydırıcı" }, { value: "device", label: "cihaz" }],
      prop: "source", toCode: { slider: null, device: '"device"' }, toProps: (v) => (v === "device" ? { source: "device" } : { roll: 6 }) },
    { key: "tolerance", label: "Düz sayılma payı (tolerance)", default: 1.5, min: 0.5, max: 5, step: 0.5, unit: "°", toCode: (v) => (v === 1.5 ? null : `{${v}}`) },
    { key: "pitch", label: "Öne eğim noktası (pitch)", default: true, toCode: { true: "{$pitch}", false: null }, toProp: (v) => (v ? -4 : null) },
    { key: "color", label: "Düz renk (color)", default: "", options: [{ value: "", label: "vurgu" }, { value: "success", label: "yeşil" }, { value: "brand-gold", label: "altın" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

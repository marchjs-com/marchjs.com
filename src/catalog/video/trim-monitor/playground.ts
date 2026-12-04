import { definePlayground } from "../../spec.ts";
import type { TrimMonitorValues } from "./demo.tsx";

const off = (key: keyof TrimMonitorValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of TrimMonitor; MarchIDE's bare component draws nothing until it gets a renderSide
export default definePlayground<TrimMonitorValues>({
  options: [
    { key: "side", label: "Başlangıç kenarı (side)", default: "roll", kind: "segmented",
      options: [{ value: "roll", label: "roll" }, { value: "a", label: "A (çıkan)" }, { value: "b", label: "B (giren)" }], toCode: { roll: null } },
    { key: "buttons", label: "Kırpma düğmeleri (buttons)", default: "all", kind: "segmented",
      options: [{ value: "all", label: "hepsi" }, { value: "roll", label: "yalnız roll" }, { value: "none", label: "yok" }],
      toCode: { all: null, roll: `{["roll"]}`, none: "{false}" }, toProp: (v) => (v === "all" ? true : v === "roll" ? ["roll"] : false) },
    { key: "steps", label: "Adımlar (steps)", default: "5", kind: "segmented",
      options: [{ value: "5", label: "±1, ±5" }, { value: "10", label: "±1, ±10" }],
      toCode: { "5": null, "10": "{[-10, -1, 1, 10]}" }, toProp: (v) => (v === "10" ? [-10, -1, 1, 10] : undefined) },
    off("timecode", "Zaman kodu (timecode)"),
    off("offsets", "Kırpma farkı (offsets)"),
    off("captions", "A / B yazıları (captions)"),
    off("modeChip", "Ripple / roll çipi (modeChip)"),
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    off("motion", "Hareket (motion)"),
  ],
});

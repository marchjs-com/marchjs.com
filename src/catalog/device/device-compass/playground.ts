import { definePlayground } from "../../spec.ts";

interface Values { source: string; mode: string; points: number; bearing: boolean; readout: boolean }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "source", label: "Kaynak (source)", default: "demo", options: [{ value: "demo", label: "deneme" }, { value: "device", label: "cihaz" }] },
    { key: "mode", label: "Kip (mode)", default: "rose", options: [{ value: "rose", label: "gül döner" }, { value: "needle", label: "iğne döner" }], toCode: { rose: null } },
    { key: "points", label: "Yönler (points)", default: 8, options: [{ value: 8, label: "8" }, { value: 4, label: "4" }], toCode: (v) => (v === 8 ? null : `{${v}}`) },
    { key: "bearing", label: "Hedef yön (bearing)", default: true, toCode: { true: "{250}", false: null }, toProp: (v) => (v ? 250 : null) },
    { key: "readout", label: "Derece göstergesi (readout)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

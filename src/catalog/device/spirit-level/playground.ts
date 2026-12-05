import { definePlayground } from "../../spec.ts";

interface Values { variant: string; source: string; tolerance: number; range: number; readout: boolean; color: string }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "variant", label: "Biçim (variant)", default: "bubble", options: [{ value: "bubble", label: "yuvarlak" }, { value: "bar", label: "tüp" }], toCode: { bubble: null } },
    { key: "source", label: "Kaynak (source)", default: "demo", options: [{ value: "demo", label: "deneme" }, { value: "device", label: "cihaz" }] },
    { key: "tolerance", label: "Düz sayılan (tolerance)", default: 1, min: 0.5, max: 5, step: 0.5, unit: "°", toCode: (v) => (v === 1 ? null : `{${v}}`) },
    { key: "range", label: "Kenardaki derece (range)", default: 15, min: 5, max: 45, step: 5, unit: "°", toCode: (v) => (v === 15 ? null : `{${v}}`) },
    { key: "readout", label: "Derece yazısı (readout)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "color", label: "Düzken renk (color)", default: "brand-green", options: [{ value: "primary", label: "vurgu" }, { value: "brand-green", label: "yeşil" }, { value: "brand-orange", label: "turuncu" }], toCode: { primary: null } },
  ],
});

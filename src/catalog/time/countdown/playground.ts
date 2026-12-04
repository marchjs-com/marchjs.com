import { definePlayground } from "../../spec.ts";

interface Values { to: number; variant: string; size: string; units: string; collapse: boolean; showLabels: boolean; separator: string; ended: string; motion: string }

const UNITS: Record<string, readonly string[] | undefined> = {
  all: undefined, hms: ["hours", "minutes", "seconds"], ms: ["minutes", "seconds"], dh: ["days", "hours", "minutes"],
};

export default definePlayground<Values>({
  options: [
    { key: "to", label: "Başlangıca kalan dakika (to)", default: 3197, min: 1, max: 10080, step: 1, unit: "dk",
      toProp: (v) => Date.now() + Number(v) * 60e3, toCode: (v) => `{Date.now() + ${v} * 60e3}` },
    { key: "variant", label: "Görünüm (variant)", default: "flip", options: [{ value: "flip", label: "çevrilen kart" }, { value: "roll", label: "yuvarlanan" }, { value: "ring", label: "halka" }, { value: "plain", label: "düz metin" }], toCode: { flip: null } },
    { key: "size", label: "Boyut (size)", default: "md", options: ["sm", "md", "lg", "xl"], toCode: { md: null } },
    { key: "units", label: "Birimler (units)", default: "all", options: [{ value: "all", label: "gün-saat-dk-sn" }, { value: "dh", label: "gün-saat-dk" }, { value: "hms", label: "saat-dk-sn" }, { value: "ms", label: "dk-sn" }],
      toProp: (v) => UNITS[String(v)], toCode: (v) => (UNITS[String(v)] ? `{${JSON.stringify(UNITS[String(v)])}}` : null) },
    { key: "collapse", label: "Baştaki sıfırları gizle (collapse)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "showLabels", label: "Birim adları (showLabels)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "separator", label: "Ayraç (separator)", default: "auto", options: [{ value: "auto", label: "varsayılan" }, { value: ":", label: ":" }, { value: "·", label: "·" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "auto" ? undefined : v === "none" ? false : v), toCode: { auto: null, none: "{false}" } },
    { key: "ended", label: "Bitiş metni (labels.ended)", default: "Vakit geldi!", kind: "text", prop: "labels",
      toProp: (v) => ({ ended: String(v || "Vakit geldi!") }), toCode: (v) => `{{ ended: ${JSON.stringify(String(v || "Vakit geldi!"))} }}` },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "slow", label: "yavaş çevirme" }, { value: "noend", label: "bitiş kutlaması yok" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "noend" ? { end: false } : v === "slow" ? { duration: 1200 } : true), toCode: { on: null, off: "{false}", noend: "{{ end: false }}", slow: "{{ duration: 1200 }}" } },
  ],
});

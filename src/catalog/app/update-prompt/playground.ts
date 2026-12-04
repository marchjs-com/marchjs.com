import { definePlayground } from "../../spec.ts";

interface Values { variant: string; position: string; version: string; notes: boolean; notesOpen: boolean; snooze: number; icon: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "card", options: [{ value: "card", label: "kart" }, { value: "band", label: "şerit" }], toCode: { card: null } },
    { key: "position", label: "Konum (position)", default: "inline", options: [{ value: "inline", label: "yerinde" }, { value: "bottom", label: "sayfanın altı" }, { value: "top", label: "sayfanın üstü" }], toCode: { bottom: null } },
    { key: "version", label: "Yeni sürüm (version)", default: "2.4", kind: "text", toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(String(v)) : null) },
    { key: "notes", label: "Yenilikler listesi (notes)", default: true, toProp: (v) => (v ? ["Sohbette dosya ekleme", "Daha hızlı arama"] : undefined), toCode: { true: "{[\"Sohbette dosya ekleme\", \"Daha hızlı arama\"]}", false: null } },
    { key: "notesOpen", label: "Yenilikler açık başlasın (notesOpen)", default: false, visibleWhen: (v) => v.notes },
    { key: "snooze", label: "Sonra: geri gelme süresi (snooze; 0 = Sonra yok)", default: 10, min: 0, max: 60, step: 5, unit: "sn",
      toProp: (v) => (Number(v) === 0 ? false : Number(v) * 1000), toCode: (v) => (Number(v) === 0 ? "{false}" : `{${Number(v) * 1000}}`) },
    { key: "icon", label: "İkon (icon)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Animasyon (motion)", default: "slide", options: [{ value: "slide", label: "kayarak" }, { value: "pop", label: "büyüyerek" }, { value: "fade", label: "solarak" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { slide: null, off: "{false}" } },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { value: string; presets: string; custom: string; ends: boolean; sentence: boolean; previewCount: number; locale: string; firstDay: string; color: string; disabled: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "value", label: "Kural (value, RRULE)", default: "FREQ=WEEKLY;BYDAY=SU", kind: "text" },
    { key: "presets", label: "Hazır kalıplar (presets)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "few", label: "haftalık + aylık + kendi" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "none" ? false : v === "few" ? ["weekly", "monthly", { value: "FREQ=WEEKLY;BYDAY=SA,SU", label: "Hafta sonları" }, "custom"] : undefined),
      toCode: { all: null, none: "{false}", few: "{[\"weekly\", \"monthly\", { value: \"FREQ=WEEKLY;BYDAY=SA,SU\", label: \"Hafta sonları\" }, \"custom\"]}" } },
    { key: "custom", label: "Özel bölüm (custom)", default: "auto", options: [{ value: "auto", label: "gerekince" }, { value: "open", label: "hep açık" }, { value: "off", label: "gizli" }],
      toProp: (v) => (v === "auto" ? undefined : v === "open"), toCode: { auto: null, open: "", off: "{false}" } },
    { key: "ends", label: "Bitiş bölümü (ends)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "sentence", label: "Cümle (sentence)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "previewCount", label: "Önizlenen tarih (previewCount)", default: 6, options: [{ value: 0, label: "yok" }, { value: 3, label: "3" }, { value: 6, label: "6" }, { value: 10, label: "10" }], toCode: (v) => (v === 6 ? null : `{${v}}`) },
    { key: "locale", label: "Dil (locale)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "English" }], toCode: { tr: null } },
    { key: "firstDay", label: "Haftanın ilk günü (firstDay)", default: "auto", options: [{ value: "auto", label: "dile göre" }, { value: "1", label: "Pazartesi" }, { value: "0", label: "Pazar" }],
      toProp: (v) => (v === "auto" ? undefined : Number(v)), toCode: { auto: null, "1": "{1}", "0": "{0}" } },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "vurgu" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-purple", label: "mor" }, { value: "brand-green", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "disabled", label: "Kapalı (disabled)", default: false },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "pop", label: "zıplayarak" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "pop" ? { enter: "pop", stagger: 60 } : undefined), toCode: { on: null, off: "{false}", pop: "{{ enter: \"pop\", stagger: 60 }}" } },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { home: string; step: number; workHours: boolean; dayHours: boolean; editable: boolean; nav: boolean; hour12: string; locale: string; color: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "home", label: "Ev saati (home)", default: "Europe/Istanbul", options: [{ value: "Europe/Istanbul", label: "İstanbul" }, { value: "Europe/Berlin", label: "Berlin" }, { value: "America/New_York", label: "New York" }, { value: "Asia/Tokyo", label: "Tokyo" }],
      toCode: { "Europe/Istanbul": null } },
    { key: "step", label: "Adım (step)", default: 15, options: [{ value: 5, label: "5 dk" }, { value: 15, label: "15 dk" }, { value: 30, label: "30 dk" }, { value: 60, label: "1 sa" }], toCode: (v) => (v === 15 ? null : `{${v}}`) },
    { key: "workHours", label: "Çalışma saati bandı (workHours)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "dayHours", label: "Gece gölgesi (dayHours)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "editable", label: "Düzenlenebilir (editable)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "nav", label: "Gün çubuğu (nav)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "hour12", label: "Saat biçimi (hour12)", default: "auto", options: [{ value: "auto", label: "dile göre" }, { value: "24", label: "24 saat" }, { value: "12", label: "12 saat" }],
      toProp: (v) => (v === "auto" ? undefined : v === "12"), toCode: { auto: null, "24": "{false}", "12": "" } },
    { key: "locale", label: "Dil (locale)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "English" }, { value: "de", label: "Deutsch" }], toCode: { tr: null } },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "vurgu" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-blue", label: "mavi" }, { value: "brand-green", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "slow", label: "yavaş kayma" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "slow" ? { glide: 900, easing: "in-out" } : undefined), toCode: { on: null, off: "{false}", slow: "{{ glide: 900, easing: \"in-out\" }}" } },
  ],
});

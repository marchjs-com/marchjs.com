import { definePlayground } from "../../spec.ts";

interface Values { mode: string; days: number; slot: number; startHour: number; endHour: number; weekly: boolean; timeZone: string; viewer: string; best: number; details: boolean; legend: boolean; help: string; color: string; readonly: boolean; locale: string; motion: string; label: string }

export default definePlayground<Values>({
  options: [
    { key: "mode", label: "Kip (mode)", default: "book", options: [{ value: "book", label: "rezervasyon" }, { value: "paint", label: "boya" }, { value: "group", label: "grup" }], toCode: { paint: null } },
    { key: "days", label: "Gün sayısı (days)", default: 6, options: [{ value: 3, label: "3" }, { value: 5, label: "5" }, { value: 6, label: "6" }, { value: 7, label: "7" }], toCode: (v) => (v === 7 ? null : `{${v}}`) },
    { key: "slot", label: "Satır süresi (slot)", default: 30, options: [{ value: 15, label: "15 dk" }, { value: 30, label: "30 dk" }, { value: 60, label: "60 dk" }], toCode: (v) => (v === 30 ? null : `{${v}}`) },
    { key: "startHour", label: "İlk saat (startHour)", default: 9, options: [{ value: 8, label: "08" }, { value: 9, label: "09" }, { value: 10, label: "10" }], toCode: (v) => (v === 9 ? null : `{${v}}`) },
    { key: "endHour", label: "Son saat (endHour)", default: 21, options: [{ value: 18, label: "18" }, { value: 21, label: "21" }, { value: 23, label: "23" }], toCode: (v) => (v === 18 ? null : `{${v}}`) },
    { key: "weekly", label: "Tipik hafta (weekly)", default: false },
    { key: "timeZone", label: "Saat dilimi (timeZone)", default: "Europe/Istanbul", options: [{ value: "Europe/Istanbul", label: "İstanbul" }, { value: "Europe/London", label: "Londra" }, { value: "Asia/Tokyo", label: "Tokyo" }] },
    { key: "viewer", label: "İzleyicinin dilimi (viewerTimeZone)", default: "same", options: [{ value: "same", label: "aynı" }, { value: "Europe/Berlin", label: "Berlin" }, { value: "America/New_York", label: "New York" }],
      prop: "viewerTimeZone", toProp: (v, all) => (v === "same" ? all.timeZone : v), toCode: { same: null } },
    { key: "best", label: "Parlayan en iyi aralık (best)", default: 3, options: [{ value: 0, label: "yok" }, { value: 1, label: "1" }, { value: 3, label: "3" }], toCode: (v) => (v === 3 ? null : `{${v}}`), visibleWhen: (v) => v.mode === "group" },
    { key: "details", label: "Kim müsait paneli (details)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.mode === "group" },
    { key: "legend", label: "Renk açıklaması (legend)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "help", label: "Alt ipucu (help)", default: "on", options: [{ value: "on", label: "hazır metin" }, { value: "own", label: "kendi metnim" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "on" ? true : v === "off" ? false : "Boş saatini seç, ders kartın hemen gelsin."), toCode: { on: null, own: "\"Boş saatini seç, ders kartın hemen gelsin.\"", off: "{false}" } },
    { key: "color", label: "Renk (color)", default: "brand-green", options: [{ value: "primary", label: "vurgu" }, { value: "brand-green", label: "yeşil" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-purple", label: "mor" }], toCode: { primary: null } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false, visibleWhen: (v) => v.mode !== "group" },
    { key: "locale", label: "Tarih dili (locale)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en-US", label: "English (US)" }, { value: "ar-EG", label: "العربية" }], toCode: { tr: null } },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "calm", label: "yalnız parıltı" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "calm" ? { paint: false, heat: false, book: false } : true), toCode: { on: null, calm: "{{ paint: false, heat: false, book: false }}", off: "{false}" } },
    { key: "label", label: "Erişilebilir ad (label)", default: "Koç Deniz'in padel takvimi", kind: "text" },
  ],
});

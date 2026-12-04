import { definePlayground } from "../../spec.ts";
import { todayIso, addDays } from "march/forms";

interface Values { attendees: string; duration: number; days: number; dayStart: number; dayEnd: number; step: number; workHours: boolean; quorum: string; fallback: boolean; limit: number; ruler: boolean; common: boolean; avatars: boolean; color: string; locale: string; motion: string; label: string }

// attendees is required: MarchIDE's raw <FreeSlotFinder /> gets the HADİ İzmir meetup organizers (kind "json", from tomorrow on)
export const FIRST = addDays(todayIso(), 1);
const at = (day: number, hm: string): string => `${addDays(FIRST, day)}T${hm}`;
export const ATTENDEES = JSON.stringify([
  { name: "Ece (HADİ İzmir)", color: "brand-orange", busy: [{ start: at(0, "09:00"), end: at(0, "10:30"), title: "Mekân turu, Alsancak" }, { start: at(0, "13:00"), end: at(0, "14:00") }, { start: at(1, "16:00"), end: at(1, "18:00") }] },
  { name: "Mert", color: "brand-blue", busy: [{ start: at(0, "11:00"), end: at(0, "12:30"), title: "Sponsor görüşmesi" }, { start: at(0, "16:00"), end: at(0, "17:30") }, { start: at(1, "09:00"), end: at(1, "11:00") }] },
  { name: "Zeynep", color: "brand-green", busy: [{ start: at(0, "10:00"), end: at(0, "11:00") }, { start: at(0, "14:30"), end: at(0, "15:30") }, { start: at(2, "13:00"), end: at(2, "15:00") }] },
  { name: "Can (Berlin)", color: "brand-purple", timeZone: "Europe/Berlin", busy: [{ start: at(0, "12:30"), end: at(0, "13:30") }, { start: at(1, "12:00"), end: at(1, "13:00") }] },
  { name: "Selin", color: "brand-pink", busy: [{ start: at(0, "17:30"), end: at(0, "19:00"), title: "Koşu kulübü" }, { start: at(1, "14:00"), end: at(1, "15:00") }] },
]);

export default definePlayground<Values>({
  options: [
    { key: "attendees", label: "Katılımcılar (attendees, JSON)", default: ATTENDEES, kind: "json", toCode: (x) => `{${String(x)}}` },
    { key: "duration", label: "Toplantı süresi (duration)", default: 60, options: [{ value: 30, label: "30 dk" }, { value: 45, label: "45 dk" }, { value: 60, label: "1 sa" }, { value: 90, label: "1,5 sa" }], toCode: (v) => (v === 60 ? null : `{${v}}`) },
    { key: "days", label: "Gün sayısı (days)", default: 1, options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }], toCode: (v) => (v === 1 ? null : `{${v}}`) },
    { key: "dayStart", label: "Başlangıç saati (dayStart)", default: 8, options: [{ value: 7, label: "07" }, { value: 8, label: "08" }, { value: 10, label: "10" }], toCode: (v) => (v === 8 ? null : `{${v}}`) },
    { key: "dayEnd", label: "Bitiş saati (dayEnd)", default: 20, options: [{ value: 18, label: "18" }, { value: 20, label: "20" }, { value: 22, label: "22" }], toCode: (v) => (v === 20 ? null : `{${v}}`) },
    { key: "step", label: "Aday adımı (step)", default: 15, options: [{ value: 15, label: "15 dk" }, { value: 30, label: "30 dk" }, { value: 60, label: "60 dk" }], toCode: (v) => (v === 15 ? null : `{${v}}`) },
    { key: "workHours", label: "Mesai 09–18 (workHours)", default: true, toProp: (v) => (v ? { start: "09:00", end: "18:00" } : undefined), toCode: { true: "{{ start: \"09:00\", end: \"18:00\" }}", false: null } },
    { key: "quorum", label: "Kaç kişi boş olmalı (quorum)", default: "all", options: [{ value: "all", label: "herkes" }, { value: "minus1", label: "biri hariç" }],
      toProp: (v, all) => (v === "all" ? undefined : Math.max(1, (JSON.parse(all.attendees || "[]") as unknown[]).length - 1)), toCode: { all: null, minus1: "{4}" } },
    { key: "fallback", label: "Bulunmazsa biri hariç öner (fallback)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.quorum === "all" },
    { key: "limit", label: "Öneri sayısı (limit)", default: 6, options: [{ value: 3, label: "3" }, { value: 6, label: "6" }, { value: 9, label: "9" }], toCode: (v) => (v === 6 ? null : `{${v}}`) },
    { key: "ruler", label: "Cetvel (ruler)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "common", label: "Herkes boş satırı (common)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "avatars", label: "Avatarlar (avatars)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "color", label: "Renk (color)", default: "brand-orange", options: [{ value: "primary", label: "vurgu" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-green", label: "yeşil" }, { value: "brand-blue", label: "mavi" }], toCode: { primary: null } },
    { key: "locale", label: "Tarih dili (locale)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en-US", label: "English (US)" }, { value: "ar-EG", label: "العربية" }], toCode: { tr: null } },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "band", label: "yalnız bant" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "band" ? { chips: false, free: false } : true), toCode: { on: null, band: "{{ chips: false, free: false }}", off: "{false}" } },
    { key: "label", label: "Erişilebilir ad (label)", default: "HADİ İzmir buluşması: ortak saat", kind: "text" },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { inline: boolean; filters: boolean; groupBy: boolean; stack: boolean; tools: boolean; preferences: boolean; color: string; motion: boolean }

// MarchIDE: the raw NotificationCenter gets a few items
const items = [
  { id: 1, kind: "like", actors: [{ name: "Ayşe" }, { name: "Mert" }], text: "fotoğrafını beğendi", time: "2026-12-04T09:00:00" },
  { id: 2, kind: "mention", actors: [{ name: "Deniz" }], text: "senden bahsetti", body: "@sen geliyor musun?", time: "2026-12-04T08:00:00" },
  { id: 3, kind: "follow", actors: [{ name: "Kaan" }], text: "seni takip etmeye başladı", time: "2026-12-03T10:00:00", read: true },
];

export default definePlayground<Values>({
  code: { props: { "bind:items": "{$items}" } },
  options: [
    { key: "inline", label: "Sayfa içinde (inline)", default: false, toProps: (x) => ({ inline: x, items }) },
    { key: "filters", label: "Süzgeç sekmeleri (filters)", default: true, toCode: { true: null, false: "{false}" }, toProp: (x) => (x ? undefined : false) },
    { key: "groupBy", label: "Gün grupları (groupBy)", default: true, toCode: { true: null, false: "{false}" }, toProp: (x) => (x ? "day" : false) },
    { key: "stack", label: "Konuları yığ (stack)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "tools", label: "Satır araçları (tools)", default: true, toCode: { true: null, false: "{false}" }, toProp: (x) => (x ? undefined : false) },
    { key: "preferences", label: "Ayarlar bölmesi (preferences)", default: true, toCode: { true: "{$prefs}", false: "{false}" }, toProp: (x) => (x ? {} : false) },
    { key: "color", label: "Renk (color)", default: "primary", options: [{ value: "primary", label: "tema" }, { value: "brand-purple", label: "mor" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-green", label: "yeşil" }], toCode: { primary: null } },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

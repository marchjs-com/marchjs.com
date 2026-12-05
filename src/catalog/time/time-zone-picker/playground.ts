import { definePlayground } from "../../spec.ts";

interface Values { detect: boolean; flags: boolean; showNow: boolean; recent: boolean; few: boolean; hour12: string; locale: string }

const FEW = ["Europe/Istanbul", "Europe/Berlin", "Europe/London", "America/New_York", "America/Los_Angeles", "Asia/Tokyo", "Asia/Dubai", "Australia/Sydney"];

export default definePlayground<Values>({
  options: [
    { key: "detect", label: "Bul düğmesi (detect)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "flags", label: "Ülke bayrakları (flags)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "showNow", label: "Alanda fark ve saat (showNow)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "recent", label: "Son seçimler üstte (maxRecent)", default: true, prop: "maxRecent", toProp: (v) => (v ? 4 : 0), toCode: { true: null, false: "{0}" } },
    { key: "few", label: "Yalnız 8 şehir (zones)", default: false, prop: "zones", toProp: (v) => (v ? FEW : undefined), toCode: { true: "{zones}", false: null } },
    { key: "hour12", label: "Saat biçimi (hour12)", default: "auto", options: [{ value: "auto", label: "dile göre" }, { value: "24", label: "24 saat" }, { value: "12", label: "12 saat" }],
      toProp: (v) => (v === "auto" ? undefined : v === "12"), toCode: { auto: null, "24": "{false}", "12": "" } },
    { key: "locale", label: "Dil (locale)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "English" }, { value: "de", label: "Deutsch" }], toCode: { tr: null } },
  ],
  code: { props: { "bind:value": "{$zone}" } },
});

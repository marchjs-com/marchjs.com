import { definePlayground } from "../../spec.ts";

interface Values { numeric: string; format: string; absolute: string; tip: string; minUnit: string; motion: boolean; locale: string }

export default definePlayground<Values>({
  options: [
    // date is required: the IDE's bare component shows a moment three minutes ago
    { key: "numeric", label: "Sözcükle (numeric)", default: "auto", options: [{ value: "auto", label: "dün, şimdi" }, { value: "always", label: "hep sayı" }],
      toCode: { auto: null }, toProps: (v) => ({ numeric: v, date: Date.now() - 3 * 60000 }) },
    { key: "format", label: "Uzunluk (format)", default: "long", options: [{ value: "long", label: "uzun" }, { value: "short", label: "kısa" }, { value: "narrow", label: "en kısa" }], toCode: { long: null } },
    { key: "absolute", label: "Tarihe geçiş (absoluteAfter)", default: "30", options: [{ value: "7", label: "7 gün" }, { value: "30", label: "30 gün" }, { value: "never", label: "hiç" }],
      prop: "absoluteAfter", toProp: (v) => (v === "never" ? false : Number(v) * 86400000), toCode: { "30": null, "7": "{7 * 86400000}", never: "{false}" } },
    { key: "tip", label: "Tam tarih ipucu (tip)", default: "title", options: [{ value: "title", label: "title" }, { value: "tooltip", label: "Tooltip" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "none" ? false : v), toCode: { title: null, none: "{false}" } },
    { key: "minUnit", label: "En küçük birim (minUnit)", default: "second", options: [{ value: "second", label: "saniye" }, { value: "minute", label: "dakika" }, { value: "hour", label: "saat" }], toCode: { second: null } },
    { key: "motion", label: "Sayı döner (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "locale", label: "Dil (locale)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "English" }, { value: "de", label: "Deutsch" }, { value: "ar", label: "العربية" }], toCode: { tr: null } },
  ],
  code: { props: { date: "{post.createdAt}" } },
});

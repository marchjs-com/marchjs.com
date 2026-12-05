import { definePlayground } from "../../spec.ts";

interface Values { view: string; inline: boolean; monthFormat: string; limits: boolean; closed: boolean; locale: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "view", label: "Görünüm (view)", default: "month", options: [{ value: "month", label: "ay" }, { value: "year", label: "yalnız yıl" }], toCode: { month: null } },
    { key: "inline", label: "Satır içi, alansız (inline)", default: false, toCode: { true: "", false: null } },
    { key: "monthFormat", label: "Ay adları (monthFormat)", default: "short", options: [{ value: "short", label: "kısa" }, { value: "long", label: "uzun" }, { value: "numeric", label: "sayı" }],
      toCode: { short: null }, visibleWhen: (v) => v.view === "month" },
    { key: "limits", label: "Aralık: 2025–2027 (min / max)", default: true, prop: "min", toProps: (v) => (v ? { min: "2025-01", max: "2027-12" } : {}),
      toCode: { true: { min: '"2025-01"', max: '"2027-12"' }, false: null } },
    { key: "closed", label: "Kapanmış aylar seçilmez (isDisabled)", default: true, prop: "isDisabled", toProp: (v) => (v ? (m: string) => m === "2026-01" || m === "2026-02" : undefined),
      toCode: { true: "{(m) => closed.has(m)}", false: null }, visibleWhen: (v) => v.view === "month" },
    { key: "locale", label: "Dil (locale)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "English" }, { value: "de", label: "Deutsch" }], toCode: { tr: null } },
    { key: "motion", label: "Yıl değişince (motion)", default: "slide", options: [{ value: "slide", label: "kayar" }, { value: "fade", label: "solar" }, { value: "off", label: "hareketsiz" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { slide: null, off: "{false}" } },
  ],
  code: { props: { "bind:value": "{$month}" } },
});

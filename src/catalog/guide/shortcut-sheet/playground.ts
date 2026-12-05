import { definePlayground } from "../../spec.ts";

interface Values { inline: boolean; source: string; search: boolean; columnWidth: number; showInactive: boolean; hint: boolean; openKey: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "inline", label: "Sayfada, penceresiz (inline)", default: false, toCode: { true: "", false: null } },
    { key: "source", label: "Kaynak (shortcuts / sources)", default: "hotkeys", options: [{ value: "hotkeys", label: "uygulamanın kısayolları" }, { value: "data", label: "kendi listem" }],
      prop: "shortcuts", toProp: (v) => (v === "data" ? [{ keys: "mod+k", description: "Ara", group: "Genel" }, { keys: "g i", description: "Gelen kutusu", group: "Gezinme" }] : undefined),
      toCode: { hotkeys: null, data: "{list}" } },
    { key: "search", label: "Arama (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "columnWidth", label: "En dar sütun (columnWidth)", default: 260, min: 160, max: 420, step: 20, unit: "px", toCode: (v) => (v === 260 ? null : `{${v}}`) },
    { key: "showInactive", label: "Burada çalışmayanlar soluk (showInactive)", default: true, visibleWhen: (v) => v.source === "data", toCode: { true: null, false: "{false}" } },
    { key: "hint", label: "Açan tuş satırı (hint)", default: true, visibleWhen: (v) => !v.inline, toCode: { true: null, false: "{false}" } },
    { key: "openKey", label: "Açan tuş (openKeys)", default: "question", options: [{ value: "question", label: "? ve Ctrl+/" }, { value: "f1", label: "F1" }], visibleWhen: (v) => !v.inline,
      prop: "openKeys", toProp: (v) => (v === "f1" ? "f1" : undefined), toCode: { question: null, f1: "\"f1\"" } },
    { key: "motion", label: "Hareket (motion)", default: "stagger", options: [{ value: "stagger", label: "sırayla" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { stagger: null, off: "{false}" } },
  ],
});

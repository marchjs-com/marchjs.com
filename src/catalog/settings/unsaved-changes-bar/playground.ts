import { definePlayground } from "../../spec.ts";

interface Values { placement: string; motion: string; attention: string; hotkey: boolean; fail: boolean; savedFor: number }

export default definePlayground<Values>({
  options: [
    // count is required: the IDE's bare component shows three unsaved changes
    { key: "placement", label: "Yerleşim (placement)", default: "floating", options: [{ value: "floating", label: "yüzen" }, { value: "inline", label: "şerit" }], toCode: { floating: null },
      toProps: (v) => ({ placement: v, count: 3, onSave: () => new Promise((ok) => setTimeout(ok, 600)), onDiscard: () => {} }) },
    { key: "motion", label: "Geliş (motion)", default: "slide", options: [{ value: "slide", label: "kayarak" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], toCode: { slide: null } },
    { key: "attention", label: "Ayrılma reddedilince (attention)", default: "shake", options: [{ value: "shake", label: "sallanır" }, { value: "pulse", label: "nabız" }, { value: "none", label: "yok" }], toCode: { shake: null } },
    { key: "hotkey", label: "Ctrl / ⌘ + S kısayolu (hotkey)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "savedFor", label: "\"Kaydedildi\" süresi (savedFor)", default: 1600, min: 0, max: 4000, step: 400, unit: "ms", toCode: (x) => (x === 1600 ? null : `{${x}}`) },
    { key: "fail", label: "İlk kayıt başarısız olsun (onSave)", default: false, prop: false },
  ],
  code: { props: { count: "{changes.length}", onSave: "{save}", onDiscard: "{revert}" } },
});

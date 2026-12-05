import { definePlayground } from "../../spec.ts";

type V = { requireModifier: boolean; conflicts: string; portable: boolean; recordOnFocus: boolean; clearIcon: boolean; motion: string; disabled: boolean }

export default definePlayground<V>({
  options: [
    { key: "conflicts", label: "Çakışınca (conflicts)", default: "warn", options: [{ value: "warn", label: "uyar" }, { value: "block", label: "kabul etme" }, { value: "ignore", label: "bakma" }], toCode: { warn: null } },
    { key: "requireModifier", label: "Düz harfe izin yok (requireModifier)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "portable", label: "Ctrl / ⌘ yerine mod yaz (portable)", default: false, toCode: { true: "", false: null } },
    { key: "recordOnFocus", label: "Odakta kayda başla (recordOnFocus)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "clearIcon", label: "Temizle düğmesi (clearIcon)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Tuşların belirişi (motion)", default: "pop", options: [{ value: "pop", label: "zıplayarak" }, { value: "none", label: "hareketsiz" }], toCode: { pop: null, none: "{false}" },
      toProp: (v) => (v === "none" ? false : "pop") },
    { key: "disabled", label: "Kapalı (disabled)", default: false, toCode: { true: "", false: null } },
  ],
  code: { props: { "bind:value": "{$keys}", commandId: '"doc.find"' } },
});

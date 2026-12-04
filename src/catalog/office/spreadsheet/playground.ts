import { definePlayground } from "../../spec.ts";

interface Values { together: boolean; formulaBar: boolean; toolbar: string; statusBar: boolean; frozen: boolean; currency: string; readonly: boolean; motion: string }

// MarchIDE: each option is a prop of the raw component (prop / toCode); "together" is the card's own (two sheets on one room)
export default definePlayground<Values>({
  options: [
    { key: "together", label: "Birlikte (collab)", default: false, prop: false },
    { key: "formulaBar", label: "Formül çubuğu (formulaBar)", default: true, toCode: { false: "{false}" } },
    { key: "toolbar", label: "Araç çubuğu (toolbar)", default: "full", kind: "segmented",
      options: [{ value: "full", label: "tam" }, { value: "basic", label: "sade" }, { value: "none", label: "yok" }],
      toCode: { full: null, basic: '{["history","style"]}', none: "{false}" },
      toProp: (v) => (v === "none" ? false : v === "basic" ? ["history", "style"] : true) },
    { key: "statusBar", label: "Durum çubuğu (statusBar)", default: true, toCode: { false: "{false}" } },
    { key: "frozen", label: "Sabit başlık satırı (frozenRows)", default: false, prop: "frozenRows", toCode: { true: "{1}", false: null }, toProp: (v) => (v ? 1 : 0) },
    { key: "currency", label: "Para birimi (currency)", default: "TRY", kind: "segmented", options: [{ value: "TRY", label: "₺ TRY" }, { value: "USD", label: "$ USD" }, { value: "EUR", label: "€ EUR" }], toCode: { TRY: null } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    { key: "motion", label: "Animasyon (motion)", default: "on", kind: "segmented",
      options: [{ value: "on", label: "açık" }, { value: "soft", label: "yumuşak" }, { value: "off", label: "kapalı" }],
      toCode: { on: null, soft: '{{ duration: 700, easing: "out" }}', off: "{false}" },
      toProp: (v) => (v === "off" ? false : v === "soft" ? { duration: 700, easing: "out" } : true) },
  ],
});

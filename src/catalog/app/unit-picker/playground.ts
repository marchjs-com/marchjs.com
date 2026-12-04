import { definePlayground } from "../../spec.ts";

interface Values { kind: string; dimension: string; system: string; view: string; conversions: boolean; amount: boolean; search: string; size: string; motion: string }

const DIMS: Record<string, unknown> = { all: undefined, cooking: ["mass", "volume", "temperature"], length: "length", data: "data" };

export default definePlayground<Values>({
  options: [
    { key: "kind", label: "Seçici (UnitPicker / CurrencyPicker)", default: "unit", options: [{ value: "unit", label: "ölçü birimi" }, { value: "currency", label: "para birimi" }], prop: false },
    { key: "dimension", label: "Boyutlar (dimension)", default: "cooking", options: [{ value: "cooking", label: "mutfak" }, { value: "all", label: "hepsi" }, { value: "length", label: "uzunluk" }, { value: "data", label: "veri" }],
      visibleWhen: (v) => v.kind === "unit", toProp: (v) => DIMS[String(v)], toCode: (v) => (DIMS[String(v)] === undefined ? null : `{${JSON.stringify(DIMS[String(v)])}}`) },
    { key: "system", label: "Ölçü sistemi (system)", default: "both", options: [{ value: "both", label: "ikisi de" }, { value: "auto", label: "yerel ayarınki" }, { value: "metric", label: "metrik" }, { value: "imperial", label: "emperyal" }],
      visibleWhen: (v) => v.kind === "unit", toCode: { both: null } },
    { key: "conversions", label: "Satırda diğer sistem (conversions)", default: true, visibleWhen: (v) => v.kind === "unit", toCode: { true: null, false: "{false}" } },
    { key: "amount", label: "Düğmede miktar (amount)", default: true, toProp: (v) => (v ? 250 : undefined), toCode: { true: "{$amount}", false: null } },
    { key: "view", label: "Görünüm (view)", default: "button", options: [{ value: "button", label: "düğme" }, { value: "inline", label: "liste" }], toCode: { button: null } },
    { key: "search", label: "Arama (search)", default: "auto", options: [{ value: "auto", label: "otomatik" }, { value: "on", label: "açık" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "auto" ? "auto" : v === "on"), toCode: { auto: null, on: "", off: "{false}" } },
    { key: "size", label: "Boyut (size)", default: "md", options: ["sm", "md", "lg"], visibleWhen: (v) => v.view === "button", toCode: { md: null } },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "fade", label: "solarak" }, { value: "rise", label: "yükselerek" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "on" ? true : v), toCode: { on: null, off: "{false}" } },
  ],
  code: { tag: (v) => (v.kind === "currency" ? "CurrencyPicker" : "UnitPicker"), props: { "bind:value": "{$unit}" } },
});

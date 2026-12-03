import { definePlayground } from "../../spec.ts";

interface Values { label: string; range: string; gradient: string; centered: boolean; parts: string; disabled: boolean; readonly: boolean; motion: boolean }

const RANGE_CODE: Record<string, Record<string, string | null>> = {
  ev: { min: "{-5}", max: "{5}", step: "{0.01}", unit: '"EV"' },
  percent: { min: null, max: null, step: null, unit: null },
  zero: { min: "{0}", max: "{100}", step: null, unit: '"%"' },
};
const RANGE_PROPS: Record<string, Record<string, unknown>> = {
  ev: { min: -5, max: 5, step: 0.01, unit: "EV" },
  percent: {},
  zero: { min: 0, max: 100, unit: "%" },
};
const PARTS: Record<string, unknown> = { all: undefined, noReset: ["label", "value"], value: ["value"], none: false };

export default definePlayground<Values>({
  options: [
    // a required visible name: given a default so the bare component works in MarchIDE
    { key: "label", label: "Ad (label)", default: "Pozlama", kind: "text" },
    { key: "range", label: "Aralık (min, max, step, unit)", default: "ev",
      options: [{ value: "ev", label: "−5…5 EV" }, { value: "percent", label: "−100…100" }, { value: "zero", label: "0…100 %" }],
      toCode: (v) => RANGE_CODE[v as string] ?? null, toProps: (v) => RANGE_PROPS[v as string] ?? {} },
    { key: "gradient", label: "Boyalı iz (gradient)", default: "",
      options: [{ value: "", label: "yok" }, { value: "temperature", label: "sıcaklık" }, { value: "tint", label: "ton" }, { value: "hue", label: "renk" }, { value: "saturation", label: "doygunluk" }, { value: "light", label: "ışık" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "centered", label: "Ortadan dolgu (centered)", default: true, visibleWhen: (v) => v.range !== "zero", toCode: { true: null, false: "{false}" } },
    { key: "parts", label: "Parçalar (parts)", default: "all",
      options: [{ value: "all", label: "hepsi" }, { value: "noReset", label: "sıfırlamasız" }, { value: "value", label: "yalnız değer" }, { value: "none", label: "yalnız iz" }],
      toProp: (v) => PARTS[v as string], toCode: { all: null, noReset: '{["label", "value"]}', value: '{["value"]}', none: "{false}" } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    { key: "disabled", label: "Devre dışı (disabled)", default: false },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:value": "{$ev}" } },
});

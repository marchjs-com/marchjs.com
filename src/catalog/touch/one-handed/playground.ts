import { definePlayground } from "../../spec.ts";

interface Values { offset: number; side: string; narrow: number; button: boolean; guide: boolean; swipe: boolean; handle: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    { key: "offset", label: "Kayma (offset)", default: 42, min: 20, max: 60, step: 2, unit: "%", toProp: (v) => Number(v) / 100, toCode: (v) => (v === 42 ? null : `{${Number(v) / 100}}`) },
    { key: "side", label: "Başparmak tarafı (side)", default: "none", options: [{ value: "none", label: "yok" }, { value: "start", label: "baş" }, { value: "end", label: "son" }, { value: "left", label: "sol" }, { value: "right", label: "sağ" }], toCode: { none: null } },
    { key: "narrow", label: "Daralma (narrow)", default: 86, min: 60, max: 100, step: 2, unit: "%", visibleWhen: (v) => v.side !== "none", toProp: (v) => Number(v) / 100, toCode: (v) => (v === 86 ? null : `{${Number(v) / 100}}`) },
    { key: "button", label: "Yüzen düğme (button)", default: true, toCode: { true: "{true}", false: null } },
    { key: "guide", label: "Başparmak bölgesi kılavuzu (guide)", default: false },
    { key: "swipe", label: "Kenardan kaydırma (swipe)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "handle", label: "İki kez dokunma tutamağı (handle)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

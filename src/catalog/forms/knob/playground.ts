import { definePlayground } from "../../spec.ts";

// every option writes a prop of Knob; format, valueText, onCommit, a node pointer, wheel and motion are shown in
// MarchIDE's KnobLab (they need a function or an interaction)
interface Values { size: string; bipolar: boolean; ticks: number; pointer: string; drag: string; sweep: number; color: string; showValue: boolean; label: string }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "label", label: "Ad (label)", default: "Kesim", kind: "text" },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }, { value: "lg", label: "büyük" }] },
    { key: "bipolar", label: "Ortadan (bipolar)", default: false },
    { key: "ticks", label: "Çentikler (ticks)", default: 0, options: [{ value: 0, label: "yok" }, { value: 11, label: "11" }, { value: 24, label: "24" }], toCode: (v) => (v ? `{${v}}` : null) },
    { key: "pointer", label: "İşaret (pointer)", default: "line", options: [{ value: "line", label: "çizgi" }, { value: "dot", label: "nokta" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "none" ? false : v), toCode: { line: null, none: "{false}" } },
    { key: "drag", label: "Sürükleme (drag)", default: "linear", options: [{ value: "linear", label: "yukarı / aşağı" }, { value: "circular", label: "çevresinde" }] },
    { key: "sweep", label: "Dönüş açısı (sweep)", default: 270, min: 180, max: 360, step: 10, unit: "°", toCode: (v) => (v === 270 ? null : `{${v}}`) },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "tema" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-blue", label: "mavi" }, { value: "brand-green", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "showValue", label: "Değeri göster (showValue)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

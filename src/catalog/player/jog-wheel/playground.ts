import { definePlayground } from "../../spec.ts";

// every option writes a prop of JogWheel; player, momentum, coast, pauseWhileScrub, format, valueText, motion and the
// scrub callbacks are shown in MarchIDE's JogWheelLab
interface Values { size: string; secondsPerTurn: number; detents: number; spin: boolean; grooves: boolean; center: string; color: string; label: string }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "label", label: "Ad (label)", default: "Sar", kind: "text" },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }, { value: "lg", label: "büyük" }] },
    { key: "secondsPerTurn", label: "Bir tur (secondsPerTurn)", default: 4, options: [{ value: 2, label: "2 sn" }, { value: 4, label: "4 sn" }, { value: 8, label: "8 sn" }, { value: 16, label: "16 sn" }], toCode: (v) => (v === 8 ? null : `{${v}}`) },
    { key: "detents", label: "Çentikler (detents)", default: 24, options: [{ value: 0, label: "yok" }, { value: 12, label: "12" }, { value: 24, label: "24" }, { value: 48, label: "48" }], toCode: (v) => (v === 24 ? null : `{${v}}`) },
    { key: "spin", label: "Çalarken dön (spin)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "grooves", label: "Oluklar (grooves)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "center", label: "Orta (center)", default: "time", options: [{ value: "time", label: "zaman" }, { value: "cover", label: "kapak" }, { value: "none", label: "boş" }],
      prop: "center", toProp: (v) => (v === "none" ? false : undefined), toCode: { time: null, cover: "{<Picture src={cover} alt=\"\" />}", none: "{false}" } },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "tema" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-pink", label: "pembe" }, { value: "brand-blue", label: "mavi" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
  ],
});

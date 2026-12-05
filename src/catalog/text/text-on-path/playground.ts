import { definePlayground } from "../../spec.ts";

interface Values { text: string; shape: string; bend: number; animation: string; repeat: number; fontSize: number; showPath: boolean; reverse: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // text is required: the IDE's bare component gets it too
    { key: "text", label: "Metin (text)", default: "TAZE KAVRULMUŞ KAHVE", kind: "text" },
    { key: "shape", label: "Şekil (shape)", default: "arc", options: [{ value: "arc", label: "yay" }, { value: "wave", label: "dalga" }, { value: "circle", label: "daire" }, { value: "line", label: "çizgi" }], toCode: { arc: null } },
    { key: "bend", label: "Bükülme (bend)", default: 50, min: -100, max: 100, step: 10, unit: "%", visibleWhen: (v) => v.shape === "arc" || v.shape === "wave",
      toProp: (v) => Number(v) / 100, toCode: (v) => (v === 50 ? null : `{${Number(v) / 100}}`) },
    { key: "animation", label: "Hareket (animation)", default: "enter", options: [{ value: "enter", label: "kayarak gel" }, { value: "flow", label: "ak" }, { value: "spin", label: "dön" }, { value: "none", label: "yok" }], toCode: { enter: null } },
    { key: "repeat", label: "Tekrar (repeat)", default: 1, min: 1, max: 4, step: 1, toCode: (v) => (v === 1 ? null : `{${v}}`) },
    { key: "fontSize", label: "Yazı boyu (fontSize)", default: 28, min: 16, max: 48, step: 2, toCode: (v) => (v === 28 ? null : `{${v}}`) },
    { key: "showPath", label: "Yol çizgisi (showPath)", default: false },
    { key: "reverse", label: "Ters yön (reverse)", default: false, visibleWhen: (v) => v.animation !== "none" },
    { key: "motion", label: "Hareket açık (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

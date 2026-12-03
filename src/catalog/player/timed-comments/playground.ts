import { definePlayground } from "../../spec.ts";

interface Values { size: string; cluster: number; popup: boolean; add: boolean; peaks: boolean; motion: boolean }

// MarchIDE's raw TimedComments needs comments and a length: a few sample ones
const SAMPLE = [{ time: 12, text: "Harika giriş", name: "Ada" }, { time: 40, text: "Nakarat!", name: "Bora" }, { time: 42, text: "🔥", name: "Cem" }, { time: 95, text: "Tekrar dinliyorum", name: "Ece" }];

export default definePlayground<Values>({
  code: { props: { player: "{player}", comments: "{$comments}" } },
  options: [
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "sm" }, { value: "md", label: "md" }, { value: "lg", label: "lg" }],
      toCode: { md: null }, toProps: (v) => ({ size: v, comments: SAMPLE, duration: 120, time: 0 }) },
    { key: "cluster", label: "Birleştirme mesafesi (cluster, px)", default: 28, min: 0, max: 80, step: 4, unit: "px", toCode: (v) => (v === 28 ? null : `{${v}}`) },
    { key: "peaks", label: "Dalga çubukları (peaks)", default: true, toCode: { true: "{peaks}", false: null }, toProp: (v) => (v ? [0.3, 0.7, 0.5, 0.9, 0.4, 0.6, 0.8, 0.3] : undefined) },
    { key: "popup", label: "Çalarken açılır (popup)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "add", label: "Yorum alanı (add)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

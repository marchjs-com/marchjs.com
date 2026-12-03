import { definePlayground } from "../../spec.ts";

export interface ImageHistogramValues { photo: string; mode: string; clipping: boolean; threshold: number; smooth: boolean; height: number; motion: boolean }

export default definePlayground<ImageHistogramValues>({
  options: [
    { key: "photo", label: "Fotoğraf (vitrin)", default: "landscape", prop: false,
      options: [{ value: "landscape", label: "gün batımı" }, { value: "portrait", label: "portre" }, { value: "city", label: "şehir" }, { value: "food", label: "kahvaltı" }] },
    { key: "mode", label: "Görünüm (mode)", default: "overlay",
      options: [{ value: "overlay", label: "RGB + parlaklık" }, { value: "rgb", label: "RGB" }, { value: "luma", label: "parlaklık" }, { value: "channels", label: "kanal kanal" }],
      toCode: { overlay: null } },
    { key: "clipping", label: "Kırpılma uyarıları (clipping)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "threshold", label: "Kırpılma eşiği (threshold)", default: 0.1, min: 0, max: 5, step: 0.1, unit: "%", visibleWhen: (v) => v.clipping,
      toProp: (v) => (v as number) / 100, toCode: (v) => (v === 0.1 ? null : `{${Math.round((v as number) * 10) / 1000}}`) },
    { key: "smooth", label: "Yumuşat (smooth)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "height", label: "Yükseklik (height)", default: 96, min: 48, max: 200, step: 4, unit: "px", toCode: (v) => (v === 96 ? null : `{${v}}`) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { source: "{$preview}" } },
});

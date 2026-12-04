import { definePlayground } from "../../spec.ts";
import type { GranularPadValues } from "./demo.tsx";

// source writes buffer; grainSize, pitch and density are the starting params (bind:params keeps them); the rest are
// GranularPad props. context, labels, onChange, onPlay and onStop are shown in MarchIDE's GranularPadLab
export default definePlayground<GranularPadValues>({
  options: [
    { key: "source", label: "Kaynak ses (buffer)", default: "pad", kind: "segmented", prop: "buffer",
      options: [{ value: "pad", label: "pad tonu" }, { value: "melody", label: "melodi" }, { value: "voice", label: "ses" }, { value: "beat", label: "davul" }],
      toCode: { pad: null, melody: "{songBuffer}", voice: "{voiceBuffer}", beat: "{drumBuffer}" }, toProps: () => ({}) },
    { key: "grainSize", label: "Tane boyu (params.grainSize)", default: 120, min: 10, max: 500, step: 5, unit: "ms", prop: false, toCode: () => null },
    { key: "pitch", label: "Perde (params.pitch)", default: 0, min: -24, max: 24, step: 1, unit: "yarım ton", prop: false, toCode: () => null },
    { key: "density", label: "Yoğunluk (params.density)", default: 18, min: 1, max: 80, step: 1, unit: "tane/sn", prop: false, toCode: () => null },
    { key: "particles", label: "Parçacık görünümü (particles)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "knobs", label: "Düğmeler (knobs)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "freeze", label: "Dondurma anahtarı (freeze)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: (v) => `<GranularPad bind:params={$grains}${v.source === "pad" ? "" : ` buffer={${v.source === "melody" ? "songBuffer" : v.source === "voice" ? "voiceBuffer" : "drumBuffer"}}`}${v.particles ? "" : " particles={false}"}${v.knobs ? "" : " knobs={false}"}${v.freeze ? "" : " freeze={false}"}${v.motion ? "" : " motion={false}"} />
// $grains = { grainSize: ${v.grainSize / 1000}, pitch: ${v.pitch}, density: ${v.density} }`,
});

import { definePlayground } from "../../spec.ts";
import type { MetronomeValues } from "./demo.tsx";

// every option writes a prop of Metronome; grouping, accents, voice, context, labels, pop and the countIn() helper are
// shown in MarchIDE's MetronomeLab
export default definePlayground<MetronomeValues>({
  options: [
    { key: "bpm", label: "Başlangıç temposu (bpm)", default: 120, min: 40, max: 240, step: 1, unit: "BPM" },
    { key: "signature", label: "Ölçü (signature)", default: "4/4", kind: "chips", options: ["2/4", "3/4", "4/4", "5/8", "6/8", "7/8", "9/8"], toCode: { "4/4": null } },
    { key: "subdivision", label: "Alt bölüm (subdivision)", default: 1, kind: "segmented", options: [{ value: 1, label: "♩" }, { value: 2, label: "♪♪" }, { value: 3, label: "üçleme" }, { value: 4, label: "♬♬" }], toCode: { 1: null } },
    { key: "clickSound", label: "Tık sesi (clickSound)", default: "wood", kind: "segmented", options: [{ value: "wood", label: "tahta" }, { value: "beep", label: "bip" }, { value: "click", label: "tık" }], toCode: { wood: null } },
    { key: "visual", label: "Görünüm (visual)", default: "both", kind: "segmented", options: [{ value: "both", label: "ikisi" }, { value: "pendulum", label: "sarkaç" }, { value: "dots", label: "noktalar" }], toCode: { both: null } },
    { key: "sound", label: "Ses açık (sound)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "countIn", label: "Sayıp giriş ölçüsü (countIn)", default: 0, kind: "segmented", options: [0, 1, 2], toCode: { 0: null } },
    { key: "trainer", label: "Hız antrenörü (trainer)", default: false, toCode: { true: "{{ every: 2, step: 5, max: 200 }}", false: null }, toProps: (x) => (x ? { trainer: { every: 2, step: 5, max: 200 } } : {}) },
    { key: "tap", label: "Vur düğmesi (parts.tap)", default: true, prop: "parts", toCode: { true: null, false: "{{ tap: false }}" }, toProps: (x) => ({ parts: { tap: !!x } }) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: {},
});

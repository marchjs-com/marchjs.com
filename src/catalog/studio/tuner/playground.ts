import { definePlayground } from "../../spec.ts";
import type { TunerValues } from "./demo.tsx";

const demoOnly = { prop: false as const, toCode: () => null };

// source and the Tuner props below go to Tuner; note, cents, glide and hear shape the card's test tone (no microphone
// needed). instruments, detect, parts, labels, celebrate and autoStart are shown in MarchIDE's TunerLab
export default definePlayground<TunerValues>({
  options: [
    { key: "source", label: "Kaynak (source)", default: "tone", kind: "segmented", options: [{ value: "tone", label: "test tonu" }, { value: "mic", label: "mikrofon" }],
      toCode: { tone: "{oscillator}", mic: null }, toProps: (x) => (x === "mic" ? {} : { source: () => 0.7 }) },
    { key: "note", label: "Test tonunun notası", default: 45, kind: "chips", ...demoOnly, visibleWhen: (v) => v.source === "tone",
      options: [{ value: 40, label: "Mi2 (82 Hz)" }, { value: 45, label: "La2 (110 Hz)" }, { value: 57, label: "La3 (220 Hz)" }, { value: 62, label: "Re4" }, { value: 69, label: "La4 (440 Hz)" }] },
    { key: "cents", label: "Test tonunun sapması", default: -18, min: -45, max: 45, step: 1, unit: "¢", ...demoOnly, visibleWhen: (v) => v.source === "tone" },
    { key: "glide", label: "Teli akort et (kayarak yaklaşır)", default: true, ...demoOnly, visibleWhen: (v) => v.source === "tone" },
    { key: "hear", label: "Tonu duy", default: false, ...demoOnly, visibleWhen: (v) => v.source === "tone" },
    { key: "instrument", label: "Enstrüman (instrument)", default: "guitar", kind: "chips",
      options: [{ value: "chromatic", label: "kromatik" }, { value: "guitar", label: "gitar" }, { value: "bass", label: "bas" }, { value: "ukulele", label: "ukulele" }, { value: "violin", label: "keman" }, { value: "baglama", label: "bağlama" }],
      toCode: (x) => (x === "chromatic" ? null : `"${String(x)}"`) },
    { key: "names", label: "Nota adları (names)", default: "solfege", kind: "segmented", options: [{ value: "solfege", label: "Do Re Mi" }, { value: "en", label: "C D E" }], toCode: (x) => `"${String(x)}"` },
    { key: "a4", label: "Referans La4 (a4)", default: 440, min: 430, max: 450, step: 1, unit: "Hz" },
    { key: "tolerance", label: "Akort payı (tolerance)", default: 5, min: 1, max: 20, step: 1, unit: "¢" },
    { key: "display", label: "Görünüm (display)", default: "both", kind: "segmented", options: [{ value: "both", label: "ikisi" }, { value: "needle", label: "ibre" }, { value: "strobe", label: "strobe" }], toCode: { both: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

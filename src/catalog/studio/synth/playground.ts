import { definePlayground } from "../../spec.ts";
import { PRESETS, normalizePatch } from "march/studio/synth";
import type { SynthValues } from "./demo.tsx";

/** The panel parts per choice of the "parts" option (true: all). */
export const PARTS: Record<string, unknown> = {
  all: true,
  play: ["presets", "filter", "keys"],
  design: ["oscillators", "filter", "envelopes", "lfo", "master"],
};
const TR: Record<string, string> = { "Warm Pad": "Sıcak Ped", "Bright Lead": "Parlak Lead", "Sub Bass": "Alt Bas", "Pluck": "Çekme", "Glass Keys": "Cam Tuşlar", "Retro Square": "Retro Kare" };
const PARTS_CODE: Record<string, string | null> = { all: null, play: '{["presets", "filter", "keys"]}', design: '{["oscillators", "filter", "envelopes", "lfo", "master"]}' };

// every option writes a prop of Synth (the preset is its patch); engine, presets, labels and the note events are
// shown in MarchIDE's SynthLab
export default definePlayground<SynthValues>({
  options: [
    { key: "preset", label: "Ses (patch)", default: "Warm Pad", kind: "chips",
      options: Object.keys(PRESETS).map((n) => ({ value: n, label: TR[n] ?? n })),
      prop: "patch", toCode: (x) => `{PRESETS["${String(x)}"]}`, toProp: (x) => normalizePatch({ ...PRESETS[String(x)], name: String(x) }) },
    { key: "parts", label: "Bölümler (parts)", default: "all", kind: "segmented",
      options: [{ value: "all", label: "hepsi" }, { value: "play", label: "çalmak için" }, { value: "design", label: "ses tasarımı" }],
      toCode: (x) => PARTS_CODE[String(x)] ?? null, toProp: (x) => PARTS[String(x)] },
    { key: "keys", label: "Klavye (keys)", default: "md", kind: "segmented",
      options: [{ value: "sm", label: "kısa" }, { value: "md", label: "orta" }, { value: "lg", label: "uzun" }, { value: "none", label: "yok" }],
      toCode: (x) => (x === "none" ? "{false}" : x === "md" ? null : `{{ size: "${String(x)}" }}`), toProp: (x) => (x === "none" ? false : { size: x }) },
    { key: "scope", label: "Ses görseli yuvası (scope)", default: true,
      toCode: { true: "{(out) => <Oscilloscope source={out ?? undefined} />}", false: null }, toProp: () => undefined },
    { key: "midi", label: "MIDI klavyeden çal (midi)", default: false },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "tema" }, { value: "brand-purple", label: "mor" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-green", label: "yeşil" }],
      toProp: (x) => (x || undefined), toCode: (x) => (x ? JSON.stringify(x) : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    { key: "disabled", label: "Kapalı (disabled)", default: false },
  ],
});

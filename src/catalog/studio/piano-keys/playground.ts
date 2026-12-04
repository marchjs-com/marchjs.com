import { definePlayground } from "../../spec.ts";
import type { PianoKeysValues } from "./demo.tsx";

export const RANGES: Record<string, [string, string]> = { one: ["C4", "C5"], two: ["C3", "C5"], four: ["C2", "C6"] };
export const HIGHLIGHTS: Record<string, unknown> = {
  none: undefined,
  scale: ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"],
  chord: { C4: "brand-green", E4: true, G4: true },
};

// every option writes a prop of PianoKeys (sound is the demo synth's preset, not a prop); global, sustain, active,
// pressMotion, keyHints, color and labels are shown in MarchIDE's PianoKeysLab
export default definePlayground<PianoKeysValues>({
  options: [
    { key: "range", label: "Aralık (from, to)", default: "two", kind: "segmented",
      options: [{ value: "one", label: "1 oktav" }, { value: "two", label: "2 oktav" }, { value: "four", label: "4 oktav" }],
      toCode: (x) => { const r = RANGES[String(x)] ?? RANGES["two"]!; return { from: `"${r[0]}"`, to: `"${r[1]}"` }; },
      toProps: (x) => { const r = RANGES[String(x)] ?? RANGES["two"]!; return { from: r[0], to: r[1] }; } },
    { key: "computerKeys", label: "Bilgisayar klavyesiyle çal (computerKeys)", default: true, toCode: { true: "", false: null } },
    { key: "noteLabels", label: "Nota adları (noteLabels)", default: "c", kind: "segmented",
      options: [{ value: "c", label: "yalnız Do" }, { value: "all", label: "her beyaz" }, { value: "none", label: "yok" }],
      toCode: { c: null, all: "", none: "{false}" }, toProp: (x) => (x === "all" ? true : x === "none" ? false : "c") },
    { key: "nameStyle", label: "Ad biçimi (nameStyle)", default: "letters", kind: "segmented", options: [{ value: "letters", label: "C D E" }, { value: "solfege", label: "Do Re Mi" }] },
    { key: "highlight", label: "İşaretli notalar (highlight)", default: "none", kind: "chips",
      options: [{ value: "none", label: "yok" }, { value: "scale", label: "Do majör gamı" }, { value: "chord", label: "Do akoru" }],
      toCode: { none: null, scale: '{["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"]}', chord: '{{ C4: "brand-green", E4: true, G4: true }}' },
      toProp: (x) => HIGHLIGHTS[String(x)] },
    { key: "velocity", label: "Hız (velocity)", default: "position", kind: "segmented", options: [{ value: "position", label: "basılan yerden" }, { value: "fixed", label: "sabit 0.8" }],
      toCode: { position: null, fixed: "{0.8}" }, toProp: (x) => (x === "fixed" ? 0.8 : "position") },
    { key: "size", label: "Tuş boyu (size)", default: "md", kind: "segmented", options: [{ value: "sm", label: "kısa" }, { value: "md", label: "orta" }, { value: "lg", label: "uzun" }] },
    { key: "orientation", label: "Yön (orientation)", default: "horizontal", kind: "segmented", options: [{ value: "horizontal", label: "yatay" }, { value: "vertical", label: "dikey" }] },
    { key: "colors", label: "Basılı tuş rengi (colors)", default: "accent", kind: "segmented", options: [{ value: "accent", label: "vurgu" }, { value: "rainbow", label: "gökkuşağı" }] },
    { key: "sound", label: "Örnek ses (synth PRESETS)", default: "Glass Keys", kind: "chips",
      options: [{ value: "Glass Keys", label: "cam tuşlar" }, { value: "Warm Pad", label: "sıcak ped" }, { value: "Pluck", label: "çekme" }, { value: "Retro Square", label: "retro kare" }],
      prop: false, toCode: () => null },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "disabled", label: "Kapalı (disabled)", default: false },
  ],
  code: { props: { onNoteOn: "{(n, v) => s.noteOn(n, v)}", onNoteOff: "{(n) => s.noteOff(n)}" } },
});

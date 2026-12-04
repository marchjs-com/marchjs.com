import { definePlayground } from "../../spec.ts";
import type { StepSequencerValues } from "./demo.tsx";

/** The parts per choice of the "parts" option (undefined: all on). */
export const SEQ_PARTS: Record<string, unknown> = {
  all: undefined,
  simple: { tap: false, swing: false, chain: false, copy: false, random: false, volume: false, lane: false },
  grid: { play: false, tempo: false, swing: false, patterns: false, chain: false, length: false, presets: false, copy: false, clear: false, random: false, lane: false },
};
const PARTS_CODE: Record<string, string | null> = {
  all: null,
  simple: "{{ tap: false, swing: false, chain: false, copy: false, random: false, volume: false, lane: false }}",
  grid: "{{ play: false, tempo: false, swing: false, patterns: false, chain: false, length: false, presets: false, copy: false, clear: false, random: false, lane: false }}",
};

// every option writes a prop of StepSequencer; pattern / bind:pattern, tracks, context, engine, labels, hit, random and
// the helpers (euclid, parseSteps, emptySequence) are shown in MarchIDE's StepSequencerLab
export default definePlayground<StepSequencerValues>({
  options: [
    { key: "preset", label: "Hazır desen (preset)", default: "Four on the Floor", kind: "chips",
      options: [{ value: "", label: "boş" }, { value: "Four on the Floor", label: "Four on the Floor" }, { value: "Boom Bap", label: "Boom Bap" }, { value: "Trap", label: "Trap" },
        { value: "Halay 2/4", label: "Halay 2/4" }, { value: "Çiftetelli 8/8", label: "Çiftetelli 8/8" }, { value: "Aksak 9/8", label: "Aksak 9/8" }],
      toProp: (x) => (x || undefined), toCode: (x) => (x ? JSON.stringify(x) : null) },
    { key: "voice", label: "Ses (voice)", default: "kit", kind: "segmented", visibleWhen: (v) => v.parts !== "grid", options: [{ value: "kit", label: "yerleşik set" }, { value: "none", label: "sessiz" }],
      toCode: { kit: "{kitVoice(audioContext())}", none: null }, toProp: () => undefined },
    { key: "lanes", label: "Şeritler (lanes)", default: "velocity", kind: "segmented", visibleWhen: (v) => v.parts === "all", options: [{ value: "velocity", label: "hız" }, { value: "all", label: "hız, olasılık, tekrar" }],
      toCode: { velocity: null, all: '{["velocity", "chance", "ratchet"]}' }, toProp: (x) => (x === "all" ? ["velocity", "chance", "ratchet"] : undefined) },
    { key: "parts", label: "Parçalar (parts)", default: "all", kind: "segmented", options: [{ value: "all", label: "hepsi" }, { value: "simple", label: "sade" }, { value: "grid", label: "yalnız ızgara" }],
      toCode: (x) => PARTS_CODE[String(x)] ?? null, toProp: (x) => SEQ_PARTS[String(x)] },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

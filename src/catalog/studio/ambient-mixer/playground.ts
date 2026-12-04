import { definePlayground } from "../../spec.ts";
import type { AmbientMixerValues } from "./demo.tsx";

const KINDS: Record<string, string[] | undefined> = {
  all: undefined, nature: ["rain", "forest", "waves", "fire", "night"], focus: ["cafe", "rain", "pink", "binaural"], noise: ["white", "pink", "brown"],
};
const TIMERS: Record<string, number[] | false> = { off: false, short: [1, 5, 15], long: [15, 30, 60, 90] };

// every option writes a prop of AmbientMixer; mix / bind:mix, onChange, the timer and play events, own icons and
// animations, manager, context and labels are shown in MarchIDE's AmbientMixerLab
export default definePlayground<AmbientMixerValues>({
  options: [
    { key: "kinds", label: "Kutucuklar (kinds)", default: "all", kind: "chips",
      options: [{ value: "all", label: "hepsi" }, { value: "nature", label: "doğa" }, { value: "focus", label: "odak" }, { value: "noise", label: "gürültüler" }],
      toCode: { all: null, nature: '{["rain", "forest", "waves", "fire", "night"]}', focus: '{["cafe", "rain", "pink", "binaural"]}', noise: '{["white", "pink", "brown"]}' },
      toProp: (x) => KINDS[String(x)] },
    { key: "presets", label: "Hazır karışımlar (presets)", default: true, toCode: { true: null, false: "{false}" }, toProp: (x) => (x ? undefined : false) },
    { key: "master", label: "Ana ses kaydırıcısı (master)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "timer", label: "Uyku zamanlayıcısı (timer)", default: "long", kind: "segmented",
      options: [{ value: "long", label: "15–90 dk" }, { value: "short", label: "1, 5, 15 dk" }, { value: "off", label: "yok" }],
      toCode: { long: null, short: "{[1, 5, 15]}", off: "{false}" }, toProp: (x) => TIMERS[String(x)] ?? false },
    { key: "fade", label: "Sonda kısma (fade)", default: 60, min: 5, max: 120, step: 5, unit: " sn", visibleWhen: (v) => v.timer !== "off" },
    { key: "binaural", label: "Odak vuruşu (binaural.preset)", default: "alpha", kind: "segmented", visibleWhen: (v) => v.kinds === "all" || v.kinds === "focus",
      options: [{ value: "theta", label: "teta 6 Hz" }, { value: "alpha", label: "alfa 10 Hz" }, { value: "beta", label: "beta 20 Hz" }],
      prop: "binaural", toCode: (x) => (x === "alpha" ? null : `{{ preset: "${String(x)}" }}`), toProp: (x) => ({ preset: x }) },
    { key: "icons", label: "Çizimler (icons)", default: true, toCode: { true: null, false: "{false}" }, toProp: (x) => (x ? undefined : false) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:mix": "{$mix}" } },
});

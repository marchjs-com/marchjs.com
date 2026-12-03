import { definePlayground } from "../../spec.ts";

// every option writes a prop of SpeedControl; player, format, labels, min / max / step, keys and motion are shown in
// MarchIDE's SpeedControlLab
interface Values { compact: boolean; presets: string; fine: boolean; pitchToggle: boolean; smartToggle: boolean; color: string; inverse: boolean }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "compact", label: "Küçük düğme (compact)", default: false },
    { key: "presets", label: "Hazır hızlar (presets)", default: "standard", options: [{ value: "standard", label: "0,5–2×" }, { value: "podcast", label: "podcast 1–3×" }, { value: "slow", label: "yavaş 0,25–1×" }],
      toProp: (v) => ({ standard: [0.5, 0.75, 1, 1.25, 1.5, 2], podcast: [1, 1.25, 1.5, 2, 3], slow: [0.25, 0.5, 0.75, 1] } as Record<string, number[]>)[v as string],
      toCode: { standard: null, podcast: "{[1, 1.25, 1.5, 2, 3]}", slow: "{[0.25, 0.5, 0.75, 1]}" } },
    { key: "fine", label: "İnce ayar: − kaydırıcı + (fine)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "pitchToggle", label: "Perdeyi koru anahtarı (pitchToggle)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "smartToggle", label: "Akıllı hız anahtarı (smartToggle)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "tema" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-blue", label: "mavi" }, { value: "brand-green", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "inverse", label: "Koyu medya üzerinde (inverse)", default: false, visibleWhen: (v) => v.compact },
  ],
});

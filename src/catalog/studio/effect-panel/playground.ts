import { definePlayground } from "../../spec.ts";
import { compressor } from "march/afx/effects/compressor";
import { reverb } from "march/afx/effects/reverb";
import { delay } from "march/afx/effects/delay";
import { vhs } from "march/vfx/filters/vhs";
import { chromaKey } from "march/vfx/filters/chroma-key";
import { neonGlow } from "march/vfx/filters/neon-glow";
import type { EffectPanelValues } from "./demo.tsx";

const STEP: Record<string, () => unknown> = { compressor: () => compressor(), reverb: () => reverb(), delay: () => delay(), vhs: () => vhs(), "chroma-key": () => chromaKey(), "neon-glow": () => neonGlow() };
const VIDEO = new Set(["vhs", "chroma-key", "neon-glow"]);

// every option writes a prop of EffectPanel (the effect is its value and kind); only, custom, labels and onChange are
// shown in MarchIDE's EffectPanelLab
export default definePlayground<EffectPanelValues>({
  options: [
    { key: "effect", label: "Efekt (value, kind)", default: "compressor", kind: "chips",
      options: [{ value: "compressor", label: "kompresör" }, { value: "reverb", label: "yankı" }, { value: "delay", label: "gecikme" }, { value: "vhs", label: "VHS" }, { value: "chroma-key", label: "yeşil perde" }, { value: "neon-glow", label: "neon" }],
      prop: false, toCode: () => null, toProps: (x) => ({ value: (STEP[String(x)] ?? STEP["compressor"]!)(), kind: VIDEO.has(String(x)) ? "video" : "audio" }) },
    { key: "layout", label: "Yerleşim (layout)", default: "grid", kind: "segmented", options: [{ value: "grid", label: "iki sütun" }, { value: "list", label: "liste" }] },
    { key: "reset", label: "Hepsini sıfırla düğmesi (reset)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "description", label: "Açıklama (description)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "disabled", label: "Kilitli (disabled)", default: false },
  ],
  code: (v) => `<EffectPanel kind="${VIDEO.has(v.effect) ? "video" : "audio"}" bind:value={$step}${v.layout === "list" ? ' layout="list"' : ""}${v.reset ? "" : " reset={false}"}${v.description ? "" : " description={false}"}${v.motion ? "" : " motion={false}"}${v.disabled ? " disabled" : ""} />
// $step = ${({ compressor: "compressor()", reverb: "reverb()", delay: "delay()", vhs: "vhs()", "chroma-key": "chromaKey()", "neon-glow": "neonGlow()" } as Record<string, string>)[v.effect] ?? "compressor()"}`,
});

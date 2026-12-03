import { definePlayground } from "../../spec.ts";
import { VOICE_PRESETS } from "march/afx/presets";
import type { EffectChainValues } from "./demo.tsx";

// every option writes a prop of EffectChain (kind picks the engine and the demo's source: a sound or a picture);
// value, chain, types, open, labels and the events are shown in MarchIDE's EffectChainLab
export default definePlayground<EffectChainValues>({
  options: [
    { key: "kind", label: "Motor (kind)", default: "audio", kind: "segmented", options: [{ value: "audio", label: "ses (march/afx)" }, { value: "video", label: "video (march/vfx)" }], toCode: { audio: null, video: '"video"' } },
    { key: "panel", label: "Açılan satırın paneli (panel)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "mix", label: "Kuru / ıslak kaydırıcısı (mix)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "bypass", label: "Aç / kapa anahtarı (bypass)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "add", label: "Ekleme menüsü (add)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "ab", label: "A / B karşılaştırma (ab)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "presets", label: "Hazır ayarlar ve kaydetme (presets, storageKey)", default: true, visibleWhen: (v) => v.kind === "audio",
      toCode: { true: { presets: "{VOICE_PRESETS}", storageKey: '"my-presets"' }, false: null }, toProps: (x) => (x ? { presets: VOICE_PRESETS, storageKey: "march-site-fx-presets" } : {}) },
    { key: "meters", label: "Kazanç azaltma ölçerleri (meters)", default: true, visibleWhen: (v) => v.kind === "audio", toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
  ],
  code: { props: { "bind:value": "{$fx}" } },
});

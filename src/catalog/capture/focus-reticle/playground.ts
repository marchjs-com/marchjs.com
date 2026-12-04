import { definePlayground } from "../../spec.ts";
import type { FocusReticleValues } from "./demo.tsx";

export default definePlayground<FocusReticleValues>({
  options: [
    { key: "exposure", label: "Pozlama kaydırıcısı (exposure)", default: true, toCode: { true: "{$ev}", false: null }, toProp: (v) => (v ? 0 : undefined) },
    { key: "locked", label: "Kilitli (locked)", default: false },
    { key: "lockLabel", label: "Kilit etiketi (lockLabel)", default: "AE/AF KİLİDİ", kind: "text", visibleWhen: (v) => v.locked, toProp: (v) => (v || false), toCode: (v) => (v ? JSON.stringify(v) : "{false}") },
    { key: "hideAfter", label: "Solma (hideAfter)", default: 2200, min: 0, max: 5000, step: 200, unit: "ms", visibleWhen: (v) => !v.locked, toCode: (v) => (v === 2200 ? null : `{${v}}`) },
    { key: "size", label: "Boyut (size)", default: 76, min: 48, max: 120, step: 4, unit: "px", toCode: (v) => (v === 76 ? null : `{${v}}`) },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "sarı" }, { value: "success", label: "yeşil" }, { value: "brand-blue", label: "mavi" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

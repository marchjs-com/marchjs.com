import { definePlayground } from "../../spec.ts";

interface Values { mode: string; size: string; progress: number; holdMs: number; burstInterval: number; color: string; label: string; disabled: boolean; motion: boolean }

export default definePlayground<Values>({
  stage: "fill",
  options: [
    { key: "mode", label: "Kip (mode)", default: "photo", options: [{ value: "photo", label: "fotoğraf" }, { value: "video", label: "video" }, { value: "hold", label: "dokun / basılı tut" }, { value: "burst", label: "seri" }] },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "sm" }, { value: "md", label: "md" }, { value: "lg", label: "lg" }] },
    { key: "progress", label: "İlerleme halkası (progress, kayıt dışında)", default: 0, min: 0, max: 100, step: 5, unit: "%", toProp: (v) => ((v as number) ? (v as number) / 100 : null), toCode: (v) => ((v as number) ? `{${(v as number) / 100}}` : null) },
    { key: "holdMs", label: "Basılı tutma süresi (holdMs)", default: 300, min: 150, max: 800, step: 50, unit: "ms", visibleWhen: (v) => v.mode === "hold" || v.mode === "burst", toCode: (v) => (v === 300 ? null : `{${v}}`) },
    { key: "burstInterval", label: "Seri aralığı (burstInterval)", default: 120, min: 60, max: 500, step: 20, unit: "ms", visibleWhen: (v) => v.mode === "burst", toCode: (v) => (v === 120 ? null : `{${v}}`) },
    { key: "color", label: "Kayıt rengi (color)", default: "", options: [{ value: "", label: "kırmızı" }, { value: "brand-blue", label: "mavi" }, { value: "brand-purple", label: "mor" }, { value: "success", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "label", label: "Erişilebilir ad (label)", default: "", kind: "text", toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "disabled", label: "Devre dışı (disabled)", default: false },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: (v) => (v ? null : "{false}") },
  ],
});

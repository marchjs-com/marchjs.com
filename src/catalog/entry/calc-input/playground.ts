import { definePlayground } from "../../spec.ts";

// every option is a real CalcInput prop (the raw component in MarchIDE takes them as they are)
type V = { trigger: string; preview: string; decimals: number; grouping: boolean; suffix: string; min: number; max: number; step: number; motion: boolean; disabled: boolean }

export default definePlayground<V>({
  options: [
    { key: "trigger", label: "İfade başlatan (trigger)", default: "any", options: [{ value: "any", label: "her işleç (12*3)" }, { value: "=", label: "yalnız = ile" }], toCode: { any: null, "=": '"="' } },
    { key: "preview", label: "Canlı sonuç (preview)", default: "pill", options: [{ value: "pill", label: "hap (= 40)" }, { value: "arrow", label: "kendi çizimim (→ 40)" }, { value: "hidden", label: "gizli (yalnız duyurulur)" }],
      toProp: (v) => (v === "hidden" ? false : v === "arrow" ? (r: number | null) => (r == null ? "…" : `→ ${r}`) : undefined), toCode: { pill: null, arrow: "{(r) => `→ ${r}`}", hidden: "{false}" } },
    { key: "decimals", label: "Ondalık (decimals)", default: 2, min: 0, max: 4, step: 1, toCode: (v) => `{${v}}` },
    { key: "grouping", label: "Binlik ayırıcı (grouping)", default: true, toCode: { true: "", false: null } },
    { key: "suffix", label: "Sonek (suffix)", default: "₺", options: [{ value: "", label: "yok" }, "₺", "kg", "cm"], toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "min", label: "En küçük (min)", default: 0, options: [0, -1000], toCode: (v) => `{${v}}` },
    { key: "max", label: "En büyük (max; 0 = yok)", default: 0, options: [0, 1000, 100000], toProp: (v) => (v ? v : undefined), toCode: (v) => (v ? `{${v}}` : null) },
    { key: "step", label: "Ok tuşu adımı (step)", default: 1, options: [1, 10, 100], toCode: (v) => (v === 1 ? null : `{${v}}`) },
    { key: "motion", label: "Hapın belirmesi (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "disabled", label: "Kapalı (disabled)", default: false, toCode: { true: "", false: null } },
  ],
});

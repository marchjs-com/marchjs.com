import { definePlayground } from "../../spec.ts";

// every option is a real TagInput prop (the raw component in MarchIDE takes it through toProp where the value is not the prop itself)
export const TOPICS = "tasarım, yazılım, müzik, fotoğraf, seyahat, yemek, spor, bilim, sinema, edebiyat";

type V = { suggestions: string; color: string; max: number; counter: boolean; duplicates: boolean; reorder: boolean; size: string; removeIcon: string; motion: string; validate: string; disabled: boolean; placeholder: string };

export default definePlayground<V>({
  options: [
    { key: "suggestions", label: "Öneriler (suggestions, virgülle; boş: yok)", default: TOPICS, kind: "text", toProp: (v) => (v ? v : undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "color", label: "Renk (color)", default: "auto", options: [{ value: "", label: "yok" }, { value: "auto", label: "etikete göre" }, { value: "primary", label: "vurgu" }, { value: "brand-blue", label: "mavi" }, { value: "success", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "max", label: "En çok (max)", default: 6, options: [{ value: 0, label: "sınırsız" }, { value: 4, label: "4" }, { value: 6, label: "6" }, { value: 10, label: "10" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? `{${v}}` : null) },
    { key: "counter", label: "Sayaç (counter)", default: true, visibleWhen: (v) => v.max > 0 },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }] },
    { key: "duplicates", label: "Aynı etiket iki kez (duplicates)", default: false },
    { key: "reorder", label: "Sürükle / Alt+ok ile sırala (reorder)", default: true },
    { key: "removeIcon", label: "Kaldırma düğmesi (removeIcon)", default: "x", options: [{ value: "x", label: "×" }, { value: "none", label: "yok (Backspace)" }],
      toProp: (v) => (v === "none" ? false : undefined), toCode: { x: null, none: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: "pop", options: [{ value: "pop", label: "zıpla" }, { value: "rise", label: "yüksel" }, { value: "flip", label: "çevir" }, { value: "none", label: "kapalı" }],
      toProp: (v) => (v === "none" ? false : v === "pop" ? undefined : { enter: v, exit: "fade" }),
      toCode: (v) => (v === "pop" ? null : v === "none" ? "{false}" : `{{ enter: "${v}", exit: "fade" }}`) },
    { key: "validate", label: "Denetim (validate)", default: "short", options: [{ value: "none", label: "yok" }, { value: "short", label: "en fazla 12 harf" }, { value: "lower", label: "yalnız küçük harf" }],
      toProp: (v) => (v === "short" ? (t: string) => t.length <= 12 || "En fazla 12 harf" : v === "lower" ? (t: string) => t === t.toLocaleLowerCase("tr") || "Yalnız küçük harf" : undefined),
      toCode: { none: null, short: '{(t) => t.length <= 12 || "En fazla 12 harf"}', lower: '{(t) => t === t.toLocaleLowerCase("tr") || "Yalnız küçük harf"}' } },
    { key: "placeholder", label: "Yer tutucu (placeholder)", default: "Etiket yaz, virgülle ayır", kind: "text" },
    { key: "disabled", label: "Devre dışı (disabled)", default: false },
  ],
});

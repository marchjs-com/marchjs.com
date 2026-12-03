import { definePlayground } from "../../spec.ts";

interface Values { variant: string; size: string; shape: string; color: string; motion: string; waiting: boolean; labels: string }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "solid", options: [{ value: "solid", label: "dolu" }, { value: "soft", label: "yumuşak" }, { value: "ghost", label: "sade" }, { value: "glass", label: "cam" }], toCode: { solid: null } },
    { key: "size", label: "Boyut (size)", default: "lg", options: [{ value: "sm", label: "sm" }, { value: "md", label: "md" }, { value: "lg", label: "lg" }, { value: "xl", label: "xl" }], toCode: { md: null } },
    { key: "shape", label: "Biçim (shape)", default: "round", options: [{ value: "round", label: "daire" }, { value: "square", label: "kare" }], toCode: { round: null } },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "vurgu" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-purple", label: "mor" }, { value: "success", label: "yeşil" }],
      visibleWhen: (v) => v.variant !== "ghost" && v.variant !== "glass", toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "motion", label: "Hareket (motion)", default: "morph", options: [{ value: "morph", label: "biçim değiştir" }, { value: "fade", label: "belir" }, { value: "none", label: "anında" }],
      toProp: (v) => (v === "none" ? false : v), toCode: { morph: null, none: "{false}" } },
    { key: "waiting", label: "Yükleniyor halkası (waiting)", default: false },
    { key: "labels", label: "Oynat adı (labels.play)", default: "Oynat", kind: "text", toProp: (v) => ({ play: v }), toCode: (v) => (v === "Oynat" ? null : `{{ play: ${JSON.stringify(v)} }}`) },
  ],
});

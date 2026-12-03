import { definePlayground } from "../../spec.ts";

interface Values { name: string; variant: string; color: string; lang: string }

export default definePlayground<Values>({
  options: [
    { key: "name", label: "Ad (name)", default: "İnci", kind: "text" },
    { key: "variant", label: "Biçim (variant)", default: "chip", options: [{ value: "chip", label: "renkli çip" }, { value: "label", label: "[AD]" }, { value: "text", label: "renkli ad" }], toCode: { chip: null } },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "addan" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-blue", label: "mavi" }, { value: "brand-pink", label: "pembe" }],
      visibleWhen: (v) => v.variant !== "label", toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "lang", label: "Büyük harf dili (lang)", default: "tr", options: [{ value: "tr", label: "Türkçe (i → İ)" }, { value: "en", label: "İngilizce (i → I)" }],
      visibleWhen: (v) => v.variant === "label", toCode: { tr: "\"tr\"", en: "\"en\"" } },
  ],
});

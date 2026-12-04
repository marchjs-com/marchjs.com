import { definePlayground } from "../../spec.ts";

interface Values { value: string; shape: string; eyes: string; color: string; logo: boolean; background: string; ecc: string; motion: boolean }

export default definePlayground<Values>({
  stage: "center",
  options: [
    // value is required: the bare QrCode in MarchIDE gets a link
    { key: "value", label: "Metin (value)", default: "https://hadi.app/t/", kind: "text" },
    { key: "shape", label: "Modül biçimi (shape)", default: "rounded", options: [{ value: "square", label: "kare" }, { value: "rounded", label: "yuvarlak" }, { value: "dot", label: "nokta" }] },
    { key: "eyes", label: "Köşe işaretleri (eyes)", default: "rounded", options: [{ value: "square", label: "kare" }, { value: "rounded", label: "yuvarlak" }, { value: "circle", label: "daire" }] },
    { key: "color", label: "Renk (color)", default: "text", options: [{ value: "text", label: "metin rengi" }, { value: "brand-blue", label: "mavi" }, { value: "brand-purple", label: "mor" }, { value: "brand-pink", label: "pembe" }], toCode: { text: null } },
    { key: "logo", label: "Ortada logo (logo)", default: true, toCode: { true: '"/logo.svg"', false: null }, toProp: (x) => (x ? "H" : false) },
    { key: "background", label: "Zemin (background)", default: "paper", options: [{ value: "paper", label: "açık kart" }, { value: "theme", label: "tema" }, { value: "none", label: "yok" }] },
    { key: "ecc", label: "Hata düzeltme (ecc)", default: "auto", options: [{ value: "auto", label: "otomatik" }, "L", "M", "Q", "H"], toCode: { auto: null } },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { base: string; mode: string; count: number; modes: boolean; shuffle: boolean; editor: string; contrast: string; export: boolean; motion: string; hex: boolean }

export default definePlayground<Values>({
  options: [
    { key: "base", label: "Temel renk (base)", default: "#f2801f", options: [{ value: "#f2801f", label: "turuncu" }, { value: "#3a7bd5", label: "mavi" }, { value: "#2bb673", label: "yeşil" }, { value: "#8e44ad", label: "mor" }] },
    { key: "mode", label: "Uyum (mode)", default: "analogous", options: [
      { value: "analogous", label: "komşu" }, { value: "complementary", label: "tamamlayıcı" }, { value: "triadic", label: "üçlü" }, { value: "split", label: "bölünmüş" },
      { value: "tetradic", label: "dörtlü" }, { value: "monochrome", label: "tek renk" }, { value: "shades", label: "tonlar" }], toCode: { analogous: null } },
    { key: "count", label: "Renk sayısı (count)", default: 5, min: 2, max: 10, step: 1, toCode: (v) => (v === 5 ? null : `{${v}}`) },
    { key: "modes", label: "Uyum seçici (modes)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "shuffle", label: "Karıştır düğmesi (shuffle)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "editor", label: "Düzenleyici (editor)", default: "picker", options: [{ value: "picker", label: "ColorPicker" }, { value: "input", label: "ColorInput" }, { value: "off", label: "yok" }],
      toCode: { picker: null, input: '"input"', off: "{false}" }, toProp: (v) => (v === "off" ? false : v) },
    { key: "contrast", label: "Kontrast tablosu (contrast)", default: "text", options: [{ value: "text", label: "metin renkleri" }, { value: "palette", label: "palet çiftleri" }, { value: "off", label: "yok" }],
      toCode: { text: null, palette: '"palette"', off: "{false}" }, toProp: (v) => (v === "off" ? false : v === "palette" ? "palette" : true) },
    { key: "export", label: "Dışa aktarma (export)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Renk geçişi (motion)", default: "pop", options: [{ value: "pop", label: "pop" }, { value: "fade", label: "solma" }, { value: "flip", label: "dönme" }, { value: "none", label: "yok" }], toCode: { pop: null } },
    { key: "hex", label: "Hex kodu (hex)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

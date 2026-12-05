import { definePlayground } from "../../spec.ts";

interface Values { fileName: string; removals: boolean; paste: boolean; allowUnknown: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // value is required: the IDE's bare component exports and compares a small settings object
    { key: "fileName", label: "Dosya adı (fileName)", default: "muzik-ayarlari.json", kind: "text",
      toProps: (v) => ({ fileName: v, value: { theme: "light", volume: 70, autoplay: true } }) },
    { key: "removals", label: "Kaldırılan anahtarları listele (removals)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "paste", label: "Yapıştırma kutusu (paste)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "allowUnknown", label: "Bilinmeyen anahtarları al (allowUnknown)", default: false },
    { key: "motion", label: "Satırların gelişi (motion)", default: "rise", options: [{ value: "rise", label: "yükselerek" }, { value: "none", label: "hareketsiz" }], toCode: { rise: null } },
  ],
  code: { props: { value: "{$settings}", onApply: "{(next) => $settings = next}" } },
});

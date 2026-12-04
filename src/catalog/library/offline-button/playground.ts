import { definePlayground } from "../../spec.ts";

interface Values { src: string; variant: string; size: string; speed: number; percent: boolean; menu: boolean; color: string; ownLabels: boolean; motion: boolean }

const OWN = { download: "Cebime al", downloading: "Alınıyor", done: "Cebimde", pause: "Bekle", resume: "Devam" };

export default definePlayground<Values>({
  options: [
    // the required URL: one of the site's own synthesized files (the card's first button saves it)
    { key: "src", label: "Dosya (src)", default: "media/melody.wav", options: [{ value: "media/melody.wav", label: "şarkı" }, { value: "media/podcast-1.wav", label: "podcast" }, { value: "media/beat.wav", label: "ritim" }] },
    { key: "variant", label: "Görünüm (variant)", default: "icon", options: [{ value: "icon", label: "simge" }, { value: "button", label: "düğme" }, { value: "chip", label: "çip" }], toCode: { icon: null } },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }, { value: "lg", label: "büyük" }], toCode: { md: null } },
    { key: "percent", label: "Yüzde yazısı (percent)", default: true, visibleWhen: (v) => v.variant !== "icon", toCode: { true: null } },
    { key: "menu", label: "Uzun basış menüsü (menu)", default: true, toCode: { true: null } },
    { key: "color", label: "Halka rengi (color)", default: "default", options: [{ value: "default", label: "ana renk" }, { value: "success", label: "yeşil" }, { value: "brand-orange", label: "turuncu" }],
      toProp: (v) => (v === "default" ? undefined : v), toCode: { default: null } },
    { key: "ownLabels", label: "Kendi metinlerim (labels)", default: false, prop: "labels", toCode: { true: `{${JSON.stringify(OWN)}}`, false: null }, toProp: (v) => (v ? OWN : undefined) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null } },
    // the card's own network (not a prop): how fast the simulated download runs
    { key: "speed", label: "Ağ hızı (demo)", default: 120_000, options: [{ value: 40_000, label: "yavaş" }, { value: 120_000, label: "orta" }, { value: 1_000_000, label: "hızlı" }], prop: false },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { sample: string; target: string; customMb: number; prefer: string; maxWidth: number; compare: boolean; download: boolean; library: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // the card's own: which self-made sample is loaded into `file`
    { key: "sample", label: "Örnek dosya (file)", default: "photo", options: [{ value: "photo", label: "fotoğraf (tuvalde boyandı)" }, { value: "clip", label: "4 sn klip (tuvalden kaydedildi)" }, { value: "none", label: "yok" }], prop: false },
    { key: "target", label: "Hedef (target)", default: "chat-image", options: [{ value: "messaging", label: "mesajlaşma 16 MB" }, { value: "email", label: "e-posta 25 MB" }, { value: "chat-image", label: "sohbet görseli 1 MB" }, { value: "web-image", label: "web görseli 200 KB" }, { value: "custom", label: "özel" }],
      toCode: (v) => JSON.stringify(v) },
    { key: "customMb", label: "Özel boyut (customBytes)", default: 2, min: 0.1, max: 30, step: 0.1, unit: "MB", visibleWhen: (v) => v.target === "custom",
      prop: "customBytes", toProp: (v) => Math.round(Number(v) * 1_000_000), toCode: (v) => `{${Math.round(Number(v) * 1_000_000)}}` },
    { key: "prefer", label: "Öncelik (prefer)", default: "quality", options: [{ value: "quality", label: "kalite" }, { value: "speed", label: "hız" }], toCode: { quality: null } },
    { key: "maxWidth", label: "En büyük genişlik (maxWidth)", default: 0, options: [{ value: 0, label: "sınırsız" }, { value: 1920, label: "1920" }, { value: 1280, label: "1280" }, { value: 640, label: "640" }],
      toProp: (v) => (v ? v : undefined), toCode: (v) => (v ? `{${v}}` : null) },
    { key: "compare", label: "Önce / sonra (compare)", default: true, visibleWhen: (v) => v.sample !== "clip", toCode: { true: null } },
    { key: "download", label: "İndir düğmesi (download)", default: true, toCode: { true: null } },
    { key: "library", label: "Kitaplığa kaydet (library)", default: true, toProp: (v) => (v ? { add: async () => {} } : undefined), toCode: (v) => (v ? "{mediaLibrary()}" : null) },
    { key: "motion", label: "Gösterge kayar (motion)", default: true, toCode: { true: null } },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { shots: number; countdown: number; layout: string; frame: string; title: string; date: boolean; filterChooser: boolean; prompts: boolean;
  mirror: boolean; ring: boolean; flash: boolean; develop: string; fly: boolean; paper: boolean; strip: boolean; counter: boolean; kiosk: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    { key: "shots", label: "Fotoğraf sayısı (shots)", default: 4, options: [1, 2, 3, 4, 6], toCode: (v) => (v === 4 ? null : `{${v}}`) },
    { key: "layout", label: "Yerleşim (layout)", default: "strip", options: [{ value: "strip", label: "şerit" }, { value: "grid", label: "ızgara" }, { value: "polaroid", label: "polaroid" }], toCode: { strip: null } },
    { key: "frame", label: "Çerçeve (frame)", default: "hadi", options: [{ value: "classic", label: "klasik" }, { value: "night", label: "gece" }, { value: "confetti", label: "konfeti" }, { value: "hadi", label: "HADİ" }], toCode: { classic: null } },
    { key: "title", label: "Başlık (title)", default: "HADİ Fest", kind: "text", toProp: (v) => (v ? v : false) },
    { key: "date", label: "Tarih (date)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
    { key: "countdown", label: "Geri sayım (countdown)", default: 3, options: [{ value: 0, label: "yok" }, { value: 1, label: "1 sn" }, { value: 3, label: "3 sn" }, { value: 5, label: "5 sn" }], toCode: (v) => (v === 3 ? null : `{${v}}`) },
    { key: "prompts", label: "Poz çağrıları (prompts)", default: true, visibleWhen: (v) => v.countdown > 0, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
    { key: "ring", label: "Çentik halkası (ring)", default: true, visibleWhen: (v) => v.countdown > 0 },
    { key: "flash", label: "Flaş (flash)", default: true, visibleWhen: (v) => v.countdown > 0 },
    { key: "filterChooser", label: "Filtre satırı (filterChooser)", default: true },
    { key: "mirror", label: "Ayna (mirror)", default: true },
    { key: "strip", label: "Yandaki şerit (strip)", default: true },
    { key: "fly", label: "Yuvaya uçuş (fly)", default: true, visibleWhen: (v) => v.strip && v.motion },
    { key: "develop", label: "Belirme (develop)", default: "fade", options: [{ value: "fade", label: "şipşak" }, { value: "print", label: "baskı" }, { value: "none", label: "yok" }],
      visibleWhen: (v) => v.strip && v.motion, toProp: (v) => (v === "none" ? false : v), toCode: { fade: null, none: "{false}" } },
    { key: "paper", label: "Kâğıt görünümü (paper)", default: true, visibleWhen: (v) => v.strip },
    { key: "counter", label: "Sayaç rozeti (counter)", default: true },
    { key: "kiosk", label: "Kiosk (kiosk)", default: false },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

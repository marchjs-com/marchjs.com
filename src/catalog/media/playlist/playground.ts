import { definePlayground } from "../../spec.ts";

interface Values { items: string; controls: string; sections: boolean; cover: boolean; equalizer: boolean; progress: boolean; tools: string; repeatEach: number; crossfade: number; motion: boolean; title: string }

const SHORT = [
  { src: "/media/track-a.wav", title: "Sabah Kahvesi", artist: "Mavi Kuşlar", cover: "/media/cover-1.jpg", duration: 42 },
  { src: "/media/track-b.wav", title: "Vapur Düdüğü", artist: "Kadıköy Üçlüsü", cover: "/media/cover-2.jpg", duration: 37 },
  { src: "/media/track-c.wav", title: "Gece Treni", artist: "Ada Sesleri", cover: "/media/cover-3.jpg", duration: 51 },
];

export default definePlayground<Values>({
  options: [
    // without a queue the list needs items: MarchIDE's raw <Playlist /> gets them from here
    { key: "items", label: "Liste (items)", default: "short", options: [{ value: "short", label: "kısa" }, { value: "long", label: "uzun (300, sanal)" }],
      toProp: (v) => (v === "long" ? Array.from({ length: 300 }, (_, i) => ({ ...SHORT[i % 3], title: `${SHORT[i % 3]!.title} · ${i + 1}` })) : SHORT), toCode: { short: "{items}", long: "{items}" } },
    { key: "controls", label: "Denetimler (controls)", default: "all",
      options: [{ value: "all", label: "hepsi" }, { value: "basic", label: "karıştır + tekrar" }, { value: "study", label: "ders" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "all" ? undefined : v === "basic" ? ["shuffle", "repeat"] : v === "study" ? ["repeat", "ab", "spaced"] : false),
      toCode: { all: null, basic: `{["shuffle", "repeat"]}`, study: `{["repeat", "ab", "spaced"]}`, none: "{false}" } },
    { key: "sections", label: "Bölümler (sections)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "cover", label: "Kapak (cover)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "equalizer", label: "Ekolayzer çubukları (equalizer)", default: true, visibleWhen: (v) => v.cover, toCode: { true: null, false: "{false}" } },
    { key: "progress", label: "İlerleme çizgisi (progress)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "tools", label: "Satır araçları (tools)", default: "both", options: [{ value: "both", label: "sürükle + kaldır" }, { value: "remove", label: "kaldır" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "both" ? undefined : v === "none" ? false : ["remove"]), toCode: { both: null, remove: `{["remove"]}`, none: "{false}" } },
    { key: "repeatEach", label: "Her öğe n× (repeatEach)", default: 1, options: [{ value: 1, label: "kapalı" }, { value: 2, label: "2×" }, { value: 3, label: "3×" }],
      visibleWhen: (v) => v.controls === "all" || v.controls === "study", toCode: (v) => (v === 1 ? null : `{${v}}`) },
    { key: "crossfade", label: "Geçiş (crossfade, sn)", default: 0, options: [{ value: 0, label: "kapalı" }, { value: 3, label: "3 sn" }, { value: 6, label: "6 sn" }, { value: 12, label: "12 sn" }],
      visibleWhen: (v) => v.controls === "all", toCode: (v) => (v ? `{${v}}` : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "title", label: "Başlık (title)", default: "Sıra", kind: "text", toCode: (v) => (v === "Sıra" ? null : v ? JSON.stringify(v) : "{false}") },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { lang: string; second: string; speakers: string; sdh: boolean; panel: boolean; size: number; color: string; opacity: number; edge: string; position: string; animation: string; hints: string; speak: string; avoid: boolean; live: boolean; motion: boolean }

const lookOn = (v: Values): boolean => !v.panel;
const COLORS: Record<string, string> = { white: "#ffffff", yellow: "#fff35c", cyan: "#62e3ff" };
// the bare component (MarchIDE) has no player: these tracks at 2 s show a line in every language
const RAW_TRACKS = [
  { lang: "tr", label: "Türkçe", track: { lang: "tr", cues: [{ start: 0, end: 4, text: "Gün doğuyor; saat dokuzu gösteriyor." }, { start: 0, end: 12, text: "[saat tıkırtısı]", position: { line: "5%", align: "start", position: 4 } }] } },
  { lang: "en", label: "English", track: { lang: "en", cues: [{ start: 0, end: 4, text: "The sun comes up; the clock shows nine." }] } },
  { lang: "tr-x-sdh", label: "Türkçe (SDH)", track: { lang: "tr", cues: [{ start: 0, end: 4, text: "Gün doğuyor.", speaker: "Anlatıcı" }, { start: 0, end: 12, text: "saat tıkırtısı", kind: "sound" }] } },
];
const look = (v: Values) => ({ settings: v.panel ? undefined : { size: v.size / 100, color: COLORS[v.color] ?? "#ffffff", opacity: v.opacity / 100, edge: v.edge, position: v.position } });
const lookCode = (v: Values): string | null => {
  if (v.panel) return null;
  const parts = [v.size !== 100 && `size: ${v.size / 100}`, v.color !== "white" && `color: "${COLORS[v.color]}"`, v.opacity !== 75 && `opacity: ${v.opacity / 100}`, v.edge !== "none" && `edge: "${v.edge}"`, v.position !== "bottom" && `position: "top"`].filter(Boolean);
  return parts.length ? `{{ ${parts.join(", ")} }}` : null;
};
// a few words for the bare component (MarchIDE): the card's demo has the bigger dictionary
const MINI = (word: string) => ({ gün: { gloss: "day" }, saat: { gloss: "clock" }, sun: { gloss: "güneş" }, clock: { gloss: "saat" } } as Record<string, { gloss: string }>)[word.toLocaleLowerCase("tr")] ?? null;
const feed = (push: (m: { text: string; final: boolean }) => void) => {
  const words = "Canlı yayına hoş geldiniz".split(" ");
  let i = 0;
  const t = setInterval(() => { i = (i % words.length) + 1; push({ text: words.slice(0, i).join(" "), final: i === words.length }); }, 450);
  return () => clearInterval(t);
};

export default definePlayground<Values>({
  code: { props: { player: "{player}", tracks: "{tracks}", dictionary: "{gloss}" } },
  options: [
    { key: "lang", label: "Dil (lang)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "English" }, { value: "tr-x-sdh", label: "Türkçe SDH" }, { value: "off", label: "kapalı" }],
      toCode: { tr: null }, toProps: (v) => ({ lang: v, tracks: RAW_TRACKS, time: 2 }) },
    { key: "second", label: "İkinci dil (secondLang)", prop: "secondLang", default: "none", options: [{ value: "none", label: "yok" }, { value: "en", label: "English" }, { value: "tr", label: "Türkçe" }],
      visibleWhen: (v) => v.lang !== "off" && !v.live, toProp: (v) => (v === "none" ? undefined : v), toCode: { none: null } },
    { key: "speakers", label: "Konuşanlar (speakers)", default: "chip", options: [{ value: "chip", label: "renkli çip" }, { value: "label", label: "[AD]" }, { value: "off", label: "gizli" }],
      visibleWhen: (v) => v.lang === "tr-x-sdh" && v.sdh && !v.live, toProp: (v) => (v === "off" ? false : v), toCode: { chip: null, off: "{false}" } },
    { key: "sdh", label: "SDH: konuşan adları ve sesler (sdh)", default: true, visibleWhen: (v) => (v.lang === "tr-x-sdh" || v.lang === "tr") && !v.live, toCode: (v) => (v ? null : "{false}") },
    { key: "panel", label: "İzleyici ayar paneli (CaptionSettings)", prop: false, default: false },
    { key: "size", label: "Boyut (settings.size)", prop: "settings", default: 100, min: 50, max: 250, step: 10, unit: "%", visibleWhen: lookOn, toProps: (_x, v) => look(v), toCode: (_x, v) => lookCode(v) },
    { key: "color", label: "Metin rengi (settings.color)", prop: "settings", default: "white", options: [{ value: "white", label: "beyaz" }, { value: "yellow", label: "sarı" }, { value: "cyan", label: "camgöbeği" }],
      visibleWhen: lookOn, toProps: (_x, v) => look(v), toCode: (_x, v) => lookCode(v) },
    { key: "opacity", label: "Kutu saydamlığı (settings.opacity)", prop: "settings", default: 75, min: 0, max: 100, step: 5, unit: "%", visibleWhen: lookOn, toProps: (_x, v) => look(v), toCode: (_x, v) => lookCode(v) },
    { key: "edge", label: "Kenar (settings.edge)", prop: "settings", default: "none", options: [{ value: "none", label: "yok" }, { value: "outline", label: "çerçeve" }, { value: "shadow", label: "gölge" }, { value: "raised", label: "kabartma" }, { value: "depressed", label: "oyma" }],
      visibleWhen: lookOn, toProps: (_x, v) => look(v), toCode: (_x, v) => lookCode(v) },
    { key: "position", label: "Konum (settings.position)", prop: "settings", default: "bottom", options: [{ value: "bottom", label: "altta" }, { value: "top", label: "üstte" }],
      visibleWhen: lookOn, toProps: (_x, v) => look(v), toCode: (_x, v) => lookCode(v) },
    { key: "animation", label: "Giriş (animation)", default: "fade", options: [{ value: "fade", label: "belirme" }, { value: "rise", label: "yükselme" }, { value: "none", label: "yok" }],
      visibleWhen: (v) => v.motion, toCode: { fade: null } },
    { key: "hints", label: "Sözlük ipuçları (dictionary, hints)", prop: "hints", default: "popover", options: [{ value: "popover", label: "dokununca balon" }, { value: "inline", label: "kelime üstünde" }, { value: "off", label: "kapalı" }],
      visibleWhen: (v) => v.lang !== "off" && !v.live,
      toProps: (v) => (v === "off" ? {} : { hints: v, dictionary: MINI }), toCode: { popover: null, inline: "\"inline\"", off: null } },
    { key: "speak", label: "Söyleniş (speak)", default: "system", options: [{ value: "system", label: "sistem sesi" }, { value: "off", label: "kapalı" }],
      visibleWhen: (v) => v.hints !== "off" && v.lang !== "off" && !v.live, toProp: (v) => (v === "off" ? false : undefined), toCode: { system: null, off: "{false}" } },
    { key: "avoid", label: "Gömülü yazıdan kaç (avoid)", default: false, toProp: (v) => (v ? [{ x: 0, y: 0.78, w: 1, h: 0.14 }] : undefined), toCode: (v) => (v ? "{[{ x: 0, y: 0.78, w: 1, h: 0.14 }]}" : null) },
    { key: "live", label: "Canlı altyazı (live)", default: false, toProp: (v) => (v ? feed : undefined), toCode: (v) => (v ? "{feed}" : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: (v) => (v ? null : "{false}") },
  ],
});

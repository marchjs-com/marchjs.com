import { definePlayground } from "../../spec.ts";

interface Values { source: string; layout: string; align: string; cover: string; grain: boolean; gradient: boolean; quote: string; brand: string; title: string; artist: string; download: boolean; share: boolean; motion: boolean }

const LINES: Record<string, string> = {
  verse: "Sabah ışığı pencerede\nkahvem soğudu, sen yoksun",
  reply: "Buradayım, kapıyı aç\nrüzgâr getirdi adımı",
  folk: "Üsküdar'a gider iken aldı da bir yağmur\nKâtibimin setresi uzun, eteği çamur",
};

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "source", label: "Satırlar (lines / track)", default: "verse", options: [{ value: "verse", label: "ilk dize" }, { value: "reply", label: "cevap" }, { value: "folk", label: "türkü" }, { value: "track", label: "LRC'den 12–16 sn" }],
      toProps: (v) => (v === "track" ? { lines: "Birlikte söyle, birlikte\nşehir uyansın sesimizle" } : { lines: LINES[v as string] }),
      toCode: (v) => (v === "track" ? "{track} from={12} to={16}" : JSON.stringify(LINES[v as string])), prop: "lines" },
    { key: "layout", label: "Düzen (layout)", default: "square", options: [{ value: "square", label: "kare" }, { value: "story", label: "hikâye 9:16" }, { value: "wide", label: "geniş 16:9" }], toCode: { square: null } },
    { key: "align", label: "Hiza (align)", default: "start", options: [{ value: "start", label: "başta" }, { value: "center", label: "ortada" }], toCode: { start: null } },
    { key: "cover", label: "Kapak ve renkler (cover)", default: "cover-1", options: [{ value: "cover-1", label: "kapak 1" }, { value: "cover-2", label: "kapak 2" }, { value: "cover-3", label: "kapak 3" }, { value: "cover-4", label: "kapak 4" }, { value: "", label: "yok" }],
      toProp: (v) => (v ? `/media/${v}.jpg` : undefined), toCode: (v) => (v ? JSON.stringify(`/media/${v}.jpg`) : null) },
    { key: "title", label: "Başlık (title)", default: "Birlikte söyle", kind: "text" },
    { key: "artist", label: "Sanatçı (artist)", default: "March", kind: "text" },
    { key: "quote", label: "Tırnak (quote)", default: "on", options: [{ value: "on", label: "“" }, { value: "«", label: "«" }, { value: "♪", label: "♪" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "on" ? true : v === "off" ? false : v), toCode: (v) => (v === "on" ? null : v === "off" ? "{false}" : JSON.stringify(v)) },
    { key: "brand", label: "Alt satır (brand)", default: "marchjs.com", kind: "text", toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "gradient", label: "Renk geçişi (gradient)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "grain", label: "Film greni (grain)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "download", label: "İndir düğmesi (download)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "share", label: "Paylaş düğmesi (share)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Satırlar yükselir (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

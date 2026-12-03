import { definePlayground } from "../../spec.ts";

interface Values { source: string; tap: string; zoom: number; snap: boolean; bpm: number; waveform: boolean; overview: boolean; list: boolean; validate: string; readonly: boolean; motion: boolean }

// "Pencere", a short poem we wrote ourselves, untimed (two seconds a line): turn on tap mode and tap it onto the
// synthesized /media/melody.wav. The other source is the site's own /media/melody.lrc (word times).
export const POEM = "Pencereyi araladım\nsabah çay kokuyordu\nbir serçe kondu pervaza\nşarkını bana bıraktı"
const lines = POEM.split("\n")
export const TRACK = { lang: "tr", meta: { title: "Pencere" }, cues: lines.map((text, i) => ({ start: 2 + i * 2, end: 3.8 + i * 2, text })) }
// decorative peaks (a made-up envelope, not an analysis of the audio): the real Waveform of march/audio goes in `waveform`
export const PEAKS = Array.from({ length: 210 }, (_, i) => Math.round((0.25 + 0.55 * Math.abs(Math.sin(i / 7)) * (0.6 + 0.4 * Math.sin(i / 23))) * 100) / 100)

export default definePlayground<Values>({
  code: { props: { media: "\"/media/melody.wav\"", track: "{poem}" } },
  options: [
    { key: "source", label: "Kaynak", prop: false, default: "poem", options: [{ value: "poem", label: "Pencere (zamansız şiir)" }, { value: "lrc", label: "melody.lrc (kelime zamanlı)" }],
      toProps: (v) => (v === "lrc" ? { src: "/media/melody.lrc" } : { track: TRACK }) },
    { key: "tap", label: "Dokun-eşle (tap)", default: "off", options: [{ value: "off", label: "kapalı" }, { value: "line", label: "satır" }, { value: "word", label: "kelime" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { off: null, line: "\"line\"", word: "\"word\"" } },
    { key: "zoom", label: "Yakınlık (zoom)", default: 60, min: 20, max: 300, step: 10, unit: " px/sn", toCode: (v) => (v === 100 ? null : `{${v}}`) },
    { key: "snap", label: "Yapış (snap)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "bpm", label: "Vuruş ızgarası (bpm)", default: 0, min: 0, max: 160, step: 4, toProp: (v) => (v ? v : undefined), toCode: (v) => (v ? `{${v}}` : null), visibleWhen: (v) => v.snap },
    { key: "waveform", label: "Dalga (peaks)", default: true, toProp: (v) => (v ? PEAKS : undefined), prop: "peaks", toCode: (v) => (v ? "{peaks}" : null) },
    { key: "overview", label: "Genel çubuk (parts.overview)", default: true, prop: false, toProps: (_v, all) => ({ parts: { overview: all.overview, list: all.list } }) },
    { key: "list", label: "Liste (parts.list)", default: true, prop: false, toProps: (_v, all) => ({ parts: { overview: all.overview, list: all.list } }) },
    { key: "validate", label: "Denetim (validate)", default: "default", options: [{ value: "default", label: "varsayılan" }, { value: "strict", label: "sıkı (15 kr/sn)" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "strict" ? { maxCps: 15, minDuration: 1 } : undefined), toCode: { default: null, strict: "{{ maxCps: 15, minDuration: 1 }}", off: "{false}" } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false, toCode: (v) => (v ? "" : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: (v) => (v ? null : "{false}") },
  ],
});

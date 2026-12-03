import { definePlayground } from "../../spec.ts";

interface Values { duration: number; chapters: boolean; ranges: boolean; marks: string; heat: string; thumbnail: boolean; peaks: boolean; loop: boolean; live: boolean; size: string; color: string; bubble: boolean }

export default definePlayground<Values>({
  options: [
    // without a player the bar needs a length: MarchIDE's raw <Seekbar /> gets it from here
    { key: "duration", label: "Süre (duration, sn)", default: 245, min: 30, max: 4000, step: 5, unit: "sn", toCode: (v) => `{${v}}` },
    { key: "chapters", label: "Bölümler (chapters)", default: true,
      toProp: (v, all) => (v ? [{ start: 0, title: "Gün doğumu" }, { start: Math.round(all.duration * 0.25), title: "Yola çıkış" }, { start: Math.round(all.duration * 0.6), title: "Gece" }] : undefined), toCode: { true: "{chapters}", false: null } },
    { key: "ranges", label: "Giriş / jenerik (ranges)", default: true,
      toProp: (v, all) => (v ? [{ start: 0, end: Math.round(all.duration * 0.06), kind: "intro", label: "Giriş" }, { start: Math.round(all.duration * 0.92), end: all.duration, kind: "credits", label: "Jenerik" }] : undefined), toCode: { true: "{ranges}", false: null } },
    { key: "marks", label: "İşaretler (marks)", default: "both", options: [{ value: "none", label: "yok" }, { value: "dots", label: "yer imi" }, { value: "faces", label: "yorumlar" }, { value: "both", label: "ikisi" }],
      toProp: (v) => (v === "none" ? undefined : v === "dots" ? [{ time: 42, label: "En güzel yer" }] : [{ time: 74, label: "Ayşe: bu kısım çok iyi", avatar: "/media/cover-1.jpg" }]),
      toCode: (v) => (v === "none" ? null : "{marks}") },
    { key: "heat", label: "En çok oynatılan (heat)", default: "hover", options: [{ value: "off", label: "yok" }, { value: "hover", label: "üzerine gelince" }, { value: "always", label: "hep" }],
      toProps: (v) => ({ heat: v === "off" ? false : Array.from({ length: 16 }, (_, i) => 0.3 + 0.6 * Math.abs(Math.sin(i * 0.9))), heatShow: v === "always" ? "always" : "hover" }),
      toCode: { hover: null, off: "{false}", always: null } },
    { key: "thumbnail", label: "Küçük resim (thumbnail)", default: true,
      toProp: (v) => (v ? () => ({ url: "/media/video-thumbs.jpg", x: 160, y: 90, w: 160, h: 90 }) : false), toCode: { true: "{tile}", false: "{false}" }, visibleWhen: (v) => v.bubble },
    { key: "peaks", label: "Dalga (peaks)", default: false,
      toProp: (v) => (v ? Array.from({ length: 64 }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.37))) : false), toCode: { true: "{peaks}", false: null } },
    { key: "loop", label: "A-B döngü (loop)", default: false,
      toProp: (v, all) => (v ? { a: Math.round(all.duration * 0.3), b: Math.round(all.duration * 0.45) } : undefined), toCode: (v, all) => (v ? `{{ a: ${Math.round(all.duration * 0.3)}, b: ${Math.round(all.duration * 0.45)} }}` : null) },
    { key: "live", label: "Sürüklerken atla (live)", default: false },
    { key: "size", label: "Kalınlık (size)", default: "md", options: [{ value: "sm", label: "ince" }, { value: "md", label: "orta" }, { value: "lg", label: "kalın" }], toCode: { md: null } },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "vurgu" }, { value: "brand-pink", label: "pembe" }, { value: "brand-orange", label: "turuncu" }, { value: "success", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "bubble", label: "Balon (bubble)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { clip: string; lang: string; chapters: boolean; thumbnails: boolean; ranges: boolean; marks: boolean; chrome: boolean; controls: string; idleMs: number; gestures: boolean; aspect: string; fit: string; overlay: boolean; panel: boolean; end: boolean; motion: boolean }

const TRACKS = [{ lang: "tr", label: "Türkçe", src: "/media/video.tr.vtt", default: true }, { lang: "en", label: "English", src: "/media/video.en.vtt" }];

export default definePlayground<Values>({
  options: [
    // the raw <VideoPlayer /> in MarchIDE needs a video: the clip option gives it src (and the tracks)
    { key: "clip", label: "Video (src)", default: "day", options: [{ value: "day", label: "bir gün" }, { value: "waves", label: "dalgalar" }], prop: "src",
      toProps: (v) => ({ src: v === "waves" ? "/media/hadi-waves.webm" : "/media/video.webm", tracks: TRACKS, title: v === "waves" ? "HADİ dalgaları" : "Bir gün, 12 saniye" }),
      toCode: (v) => (v === "waves" ? '"/media/hadi-waves.webm"' : '"/media/video.webm"') },
    { key: "lang", label: "Altyazı (lang)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "English" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? null : v), toCode: { tr: null, off: "{null}" } },
    { key: "chapters", label: "Bölümler (chapters)", default: true, toProp: (v) => (v ? "/media/video.chapters.vtt" : undefined), toCode: { true: '"/media/video.chapters.vtt"', false: null } },
    { key: "thumbnails", label: "Küçük resimler (thumbnails)", default: true, toProp: (v) => (v ? "/media/video-thumbs.vtt" : false), toCode: { true: '"/media/video-thumbs.vtt"', false: "{false}" }, visibleWhen: (v) => v.chrome },
    { key: "ranges", label: "Giriş / kapanış (ranges)", default: true,
      toProp: (v) => (v ? [{ start: 0, end: 1.5, kind: "intro", label: "Açılış" }, { start: 11, end: 12, kind: "credits", label: "Kapanış" }] : undefined), toCode: { true: "{ranges}", false: null }, visibleWhen: (v) => v.chrome },
    { key: "marks", label: "İşaretler (marks)", default: false,
      toProp: (v) => (v ? [{ time: 6, label: "En güzel an" }, { time: 9, label: "Ece: yıldızlar!", avatar: "/media/cover-3.jpg" }] : undefined), toCode: { true: "{marks}", false: null }, visibleWhen: (v) => v.chrome },
    { key: "chrome", label: "Denetim çubuğu (chrome)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "controls", label: "Denetimler (controls)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "minimal", label: "sade" }],
      toProp: (v) => (v === "minimal" ? ["play", "seek", "time", "fullscreen"] : true), toCode: { all: null, minimal: '{["play", "seek", "time", "fullscreen"]}' }, visibleWhen: (v) => v.chrome },
    { key: "idleMs", label: "Gizlenme (idleMs, ms)", default: 2500, min: 0, max: 8000, step: 500, unit: "ms", toCode: (v) => (v === 2500 ? null : `{${v}}`) },
    { key: "gestures", label: "Dokunma hareketleri (gestures)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "aspect", label: "Oran (aspect)", default: "auto", options: [{ value: "auto", label: "videonun" }, { value: "1 / 1", label: "kare" }, { value: "21 / 9", label: "sinema" }, { value: "9 / 16", label: "dikey" }],
      toCode: { auto: null } },
    { key: "fit", label: "Sığdırma (fit)", default: "contain", options: [{ value: "contain", label: "sığdır" }, { value: "cover", label: "doldur" }], toCode: { contain: null }, visibleWhen: (v) => v.aspect !== "auto" },
    { key: "overlay", label: "Üst katman (overlay: girişi atla)", default: false, toProp: () => undefined, toCode: { true: "{<SkipIntro />}", false: null } },
    { key: "panel", label: "Yan panel (panel)", default: false, toProp: () => undefined, toCode: { true: "{(p) => <Chapters player={p} />}", false: null } },
    { key: "end", label: "Bitiş ekranı (end)", default: false, toProp: () => undefined, toCode: { true: "{UpNext}", false: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

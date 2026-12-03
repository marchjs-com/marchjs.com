import { definePlayground } from "../../spec.ts";

interface Values { variant: string; source: string; theme: string; size: string; sticky: boolean; controls: string; skip: number; lyrics: boolean; unheard: boolean; motion: boolean; region: string }

// our own synthesized files (site public/media); covers are our own drawings
const MUSIC = [
  { src: "/media/track-a.wav", title: "Sabah Kahvesi", artist: "Mavi Kuşlar", cover: "/media/cover-1.jpg" },
  { src: "/media/track-b.wav", title: "Vapur Düdüğü", artist: "Kadıköy Üçlüsü", cover: "/media/cover-2.jpg" },
  { src: "/media/track-c.wav", title: "Gece Treni", artist: "Ada Sesleri", cover: "/media/cover-3.jpg" },
];
const PODCAST = [
  { src: "/media/podcast-1.wav", title: "Bölüm 1: Ses nasıl yolculuk eder?", artist: "Merak Podcast", cover: "/media/cover-4.jpg" },
  { src: "/media/podcast-2.wav", title: "Bölüm 2: Kulağın içinde", artist: "Merak Podcast", cover: "/media/cover-4.jpg" },
];

const VARIANTS = [
  { value: "full", label: "tam" }, { value: "compact", label: "tek satır" }, { value: "mini", label: "mini çubuk" }, { value: "voice", label: "sesli mesaj" },
  { value: "vinyl", label: "plak" }, { value: "cassette", label: "kaset" }, { value: "now-playing", label: "şimdi çalıyor" }, { value: "island", label: "ada" },
  { value: "stack", label: "kart yığını" }, { value: "widget", label: "widget" }, { value: "story", label: "hikâye" }, { value: "audiobook", label: "sesli kitap" },
];

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "full", kind: "cards", options: VARIANTS, toCode: { full: null } },
    // MarchIDE's raw <AudioPlayer /> gets its tracks from here
    { key: "source", label: "Parçalar (items)", default: "music", options: [{ value: "music", label: "müzik" }, { value: "podcast", label: "podcast" }],
      visibleWhen: (v) => v.variant !== "voice", toProp: (v) => (v === "podcast" ? PODCAST : MUSIC), toCode: { music: "{tracks}", podcast: "{episodes}" }, prop: "items" },
    { key: "theme", label: "Renkler (theme)", default: "accent", options: [{ value: "accent", label: "uygulama vurgusu" }, { value: "cover", label: "kapaktan" }], toCode: { accent: null } },
    { key: "size", label: "Widget boyutu (size)", default: "m", options: [{ value: "s", label: "s" }, { value: "m", label: "m" }, { value: "l", label: "l" }], visibleWhen: (v) => v.variant === "widget", toCode: { m: null } },
    { key: "sticky", label: "Ekranın altına sabitle (sticky)", default: false, visibleWhen: (v) => v.variant === "mini" },
    { key: "controls", label: "Denetimler (controls)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "basic", label: "oynat + konum" }, { value: "none", label: "yalnız oynat" }],
      visibleWhen: (v) => !["voice", "island"].includes(v.variant),
      toProp: (v) => (v === "all" ? undefined : v === "basic" ? ["seek", "time", "prev", "next"] : false), toCode: { all: null, basic: `{["seek", "time", "prev", "next"]}`, none: "{false}" } },
    { key: "skip", label: "Atlama (skipBack / skipForward, sn)", default: 10, options: [{ value: 0, label: "yok" }, { value: 10, label: "10 / 30" }, { value: 15, label: "15 / 15" }],
      visibleWhen: (v) => ["full", "vinyl", "cassette", "now-playing", "audiobook", "stack"].includes(v.variant) && v.controls === "all",
      toProps: (v) => (v === 0 ? { skipBack: 0, skipForward: 0 } : v === 15 ? { skipBack: 15, skipForward: 15 } : {}), toCode: (v) => (v === 0 ? { skipBack: "{0}", skipForward: "{0}" } : v === 15 ? { skipBack: "{15}", skipForward: "{15}" } : null) },
    { key: "lyrics", label: "Sözler (lyrics)", default: true, visibleWhen: (v) => v.variant === "now-playing", toProp: (v) => (v ? "/media/melody.lrc" : false), toCode: { true: '"/media/melody.lrc"', false: "{false}" } },
    { key: "unheard", label: "Dinlenmedi noktası (unheard)", default: true, visibleWhen: (v) => v.variant === "voice", toCode: { true: "", false: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "region", label: "Bölge adı (labels.region)", default: "Ses oynatıcı", kind: "text", toProp: (v) => ({ region: v }), toCode: (v) => (v === "Ses oynatıcı" ? null : `{{ region: ${JSON.stringify(v)} }}`), prop: "labels" },
  ],
});

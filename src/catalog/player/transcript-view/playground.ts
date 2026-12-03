import { definePlayground } from "../../spec.ts";

interface Values { source: string; speakers: string; avatars: boolean; timestamps: boolean; highlight: string; follow: boolean; search: boolean; query: string; tools: string; virtualize: boolean; gap: number; hints: string; speak: string; motion: boolean }

// "Sesin Rengi", an episode we wrote ourselves: Ayşe and Mert talk about sound and color (its first two lines are the
// synthesized /media/podcast-1.wav). [start, end, speaker, text]; the words are spread over each line.
const LINES: [number, number, string, string][] = [
  [0.4, 4.2, "SPEAKER_00", "Merhaba, bugün sesin rengini konuşuyoruz."],
  [5.8, 9.4, "SPEAKER_01", "Her ses bir dalga, her dalga bir renk."],
  [9.8, 14.6, "SPEAKER_01", "Kalın bir ses bana koyu mavi gelir, ince bir ses ise sarı."],
  [15.4, 20.2, "SPEAKER_00", "Buna sinestezi diyorlar, değil mi? Duyuların birbirine karışması."],
  [20.6, 25.8, "SPEAKER_00", "İstanbul'da bir vapur düdüğü duyunca turuncu bir şerit görüyorum."],
  [26.6, 31.2, "SPEAKER_01", "Ben de martıların sesini beyaz kıvılcımlar gibi görürüm."],
  [31.6, 36.4, "SPEAKER_01", "Belki de herkes biraz sinestezik, sadece adını koymuyoruz."],
  [37.2, 42.0, "SPEAKER_00", "Bir deney yapalım: şimdi duyacağın sesin rengini söyle."],
  [44.5, 47.0, "SPEAKER_01", "Yeşil! Kesinlikle açık yeşil."],
  [47.6, 52.4, "SPEAKER_00", "Ben de yeşil dedim. Demek ki bu ses gerçekten yeşil."],
  [53.2, 58.0, "SPEAKER_01", "Ya da ikimiz de aynı çayırı hayal ettik."],
  [58.6, 63.6, "SPEAKER_00", "Gelecek bölümde şehrin seslerini dinleyeceğiz: vapurlar, martılar ve uzakta bir zil."],
  [64.2, 68.0, "SPEAKER_01", "Dinlediğiniz için teşekkürler, hoşça kalın."],
];
const words = (s: number, e: number, text: string) => {
  const toks = text.split(" "), total = toks.reduce((n, w) => n + w.length + 1, 0);
  let t = s;
  return toks.map((w, i) => { const d = ((e - s) * (w.length + 1)) / total, st = t; t += d; return { start: Math.round(st * 100) / 100, end: Math.round(t * 100) / 100, text: i < toks.length - 1 ? `${w} ` : w }; });
};
/** The episode as a Whisper-like track: segments with a speaker and word times. */
export const EPISODE = { lang: "tr", format: "whisper", meta: { title: "Sesin Rengi" }, cues: LINES.map(([start, end, speaker, text]) => ({ start, end, speaker, text, words: words(start, end, text) })) };
export const LENGTH = 70;
export const SPEAKERS = { SPEAKER_00: { name: "Ayşe", avatar: "/media/cover-1.jpg" }, SPEAKER_01: { name: "Mert", avatar: "/media/cover-2.jpg" } };
// our tiny Turkish → English dictionary for the episode's words (a real app calls its own service)
export const GLOSSES: Record<string, string> = {
  merhaba: "hello", bugün: "today", sesin: "of the sound", rengini: "its color", ses: "sound", dalga: "wave", renk: "color", kalın: "deep",
  mavi: "blue", ince: "thin", sarı: "yellow", duyuların: "of the senses", vapur: "ferry", turuncu: "orange", martıların: "the gulls'",
  beyaz: "white", deney: "experiment", yeşil: "green", çayırı: "the meadow", şehrin: "of the city", seslerini: "its sounds", teşekkürler: "thanks",
}
export const dictionary = (word: string) => { const g = GLOSSES[word.toLocaleLowerCase("tr")]; return g ? { gloss: g } : null; };
const speakersProp = (v: string) => (v === "names" ? SPEAKERS : v === "off" ? false : undefined);

export default definePlayground<Values>({
  code: { props: { player: "{player}", track: "{episode}" } },
  options: [
    { key: "source", label: "Kaynak", prop: false, default: "long", options: [{ value: "long", label: "Sesin Rengi (yazılı, 70 sn)" }, { value: "audio", label: "podcast-1.wav (gerçek ses)" }],
      toProps: () => ({ track: EPISODE, time: 21 }) },
    { key: "speakers", label: "Konuşanlar (speakers)", default: "names", options: [{ value: "names", label: "ad + avatar" }, { value: "ids", label: "kimlikler" }, { value: "off", label: "gizli" }],
      visibleWhen: (v) => v.source === "long", toProp: (v) => speakersProp(v as string), toCode: { names: "{{ SPEAKER_00: { name: \"Ayşe\", avatar }, SPEAKER_01: { name: \"Mert\" } }}", ids: null, off: "{false}" } },
    { key: "avatars", label: "Avatarlar (avatars)", default: true, visibleWhen: (v) => v.speakers !== "off" || v.source === "audio", toCode: (v) => (v ? null : "{false}") },
    { key: "timestamps", label: "Zaman damgaları (timestamps)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "highlight", label: "Vurgu (highlight)", default: "word", options: [{ value: "word", label: "kelime" }, { value: "paragraph", label: "paragraf" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { word: null, off: "{false}" } },
    { key: "follow", label: "Zamanı izle (follow)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "search", label: "Arama (search)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "query", label: "Aranan (query)", default: "", kind: "text", visibleWhen: (v) => v.search, toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "tools", label: "Araçlar (tools)", default: "all", options: [{ value: "all", label: "kopyala + indir" }, { value: "copy", label: "yalnız kopyala" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "all" ? undefined : v === "copy" ? ["copy"] : false), toCode: { all: null, copy: "{[\"copy\"]}", off: "{false}" } },
    { key: "gap", label: "Paragraf arası (gap)", default: 2, min: 0.5, max: 6, step: 0.5, unit: " sn", toCode: (v) => (v === 2 ? null : `{${v}}`) },
    { key: "virtualize", label: "Sanal liste (virtualize)", default: false, toCode: (v) => (v ? "" : null) },
    { key: "hints", label: "Kelime anlamları (dictionary)", prop: "hints", default: "off", options: [{ value: "off", label: "kapalı" }, { value: "inline", label: "kelime üstünde" }],
      toProps: (v) => (v === "inline" ? { dictionary } : {}), toCode: { off: null, inline: "\"inline\" dictionary={gloss}" } },
    { key: "speak", label: "Sesli oku (speak)", default: "system", options: [{ value: "system", label: "sistem sesi" }, { value: "off", label: "kapalı" }],
      toProps: (v) => (v === "off" ? { speak: false } : { sayButton: true }), toCode: { system: null, off: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: (v) => (v ? null : "{false}") },
  ],
});

// Showcase stage for CaptionOverlay: the site's own clip (/media/video.webm) with its Turkish and English WebVTT
// tracks, plus a Turkish SDH track written here (speakers, sounds) on the same timing. A player from march/av drives the
// time; when the clip is missing the player runs without an element over a gradient. Every option reaches the overlay:
// language, dual captions, SDH and speakers, the look (size, color, box, edge, position) or the CaptionSettings panel,
// entrance, glosses from our tiny Turkish ↔ English dictionary (a popover under the tapped word, or small glosses over
// every word), pronunciation (the system voice), the burned-in "lower third" to avoid, live captions and motion.
import { CaptionOverlay, type CaptionTrackRef, type Gloss } from "march/components/player/caption-overlay"
import { CaptionSettings } from "march/components/player/caption-settings"
import { PlayButton } from "march/components/player/play-button"
import { mediaPlayer } from "march/av"
import { onCleanup } from "march"
import type { Cue, CueTrack } from "march/captions"

export const code = `<div style={{ position: "relative" }}>
  <video src="/media/video.webm" ref={(v) => player.attach(v)} muted loop playsinline />
  <CaptionOverlay player={player} lang="tr" secondLang="en"
    tracks={[{ lang: "tr", label: "Türkçe", src: "/media/video.tr.vtt" }, { lang: "en", label: "English", src: "/media/video.en.vtt" }]} />
</div>
<CaptionOverlay player={player} tracks={tracks} speakers="label" sdh={{ sounds: false }} avoid={[{ x: 0, y: 0.78, w: 1, h: 0.14 }]} />
<CaptionOverlay live="wss://example.org/captions" liveLines={3} />   // partial + final cues
<CaptionOverlay player={player} tracks={tracks} dictionary={(word, { lang, target }) => api.gloss(word, lang, target)} hints="inline" />
<CaptionOverlay player={player} tracks={tracks} dictionary={gloss} speak={(text, lang) => myVoice.say(text, lang)} />`

const c = (start: number, end: number, text: string, o: Partial<Cue> = {}): Cue => ({ start, end, text, ...o })
// the same 12 seconds, as SDH: who speaks, and what is heard
const SDH: CueTrack = { lang: "tr", cues: [
  c(0.5, 3.5, "Gün doğuyor; saat dokuzu gösteriyor.", { speaker: "Anlatıcı" }),
  c(0, 12, "saat tıkırtısı", { kind: "sound", position: { line: "5%", align: "start", position: 4 } }),
  c(4.2, 7.6, "Öğle: daireler gökyüzünde dönüyor.", { speaker: "Ece" }),
  c(8.2, 11.6, "[uzakta martılar] Gece: yıldızlar yanıyor.", { speaker: "Mert" }),
] }
const TRACKS: CaptionTrackRef[] = [
  { lang: "tr", label: "Türkçe", src: "/media/video.tr.vtt", default: true },
  { lang: "en", label: "English", src: "/media/video.en.vtt" },
  { lang: "tr-x-sdh", label: "Türkçe (SDH)", track: SDH },
]
// our tiny dictionary, Turkish ↔ English (a real app calls its own service here)
const TR_EN: Record<string, Gloss> = {
  gün: { gloss: "day", pos: "isim", ipa: "ɟyn", examples: ["Güzel bir gün."] }, doğuyor: { gloss: "is rising", pos: "fiil" },
  saat: { gloss: "clock · hour", pos: "isim", ipa: "saːt", examples: ["Saat dokuz."] }, dokuzu: { gloss: "nine (the)", pos: "sayı" },
  gösteriyor: { gloss: "is showing", pos: "fiil" }, öğle: { gloss: "noon", pos: "isim" }, daireler: { gloss: "circles", pos: "isim" },
  gökyüzünde: { gloss: "in the sky", pos: "isim" }, dönüyor: { gloss: "is turning", pos: "fiil" }, gece: { gloss: "night", pos: "isim", ipa: "ɟeˈdʒe" },
  yıldızlar: { gloss: "stars", pos: "isim", ipa: "jɯɫdɯzˈɫaɾ" }, yanıyor: { gloss: "are shining", pos: "fiil" },
}
const EN_TR: Record<string, Gloss> = {
  sun: { gloss: "güneş", pos: "noun", ipa: "sʌn" }, clock: { gloss: "saat", pos: "noun", ipa: "klɒk" }, night: { gloss: "gece", pos: "noun", ipa: "naɪt" },
  stars: { gloss: "yıldızlar", pos: "noun", ipa: "stɑːz" }, nine: { gloss: "dokuz", pos: "number", ipa: "naɪn" }, noon: { gloss: "öğle", pos: "noun" },
}
const dictionary = async (word: string, ctx: { lang: string }): Promise<Gloss | null> => {
  await new Promise((r) => setTimeout(r, 120)) // a lookup takes a moment
  return (ctx.lang.startsWith("en") ? EN_TR : TR_EN)[word.toLocaleLowerCase(ctx.lang.startsWith("en") ? "en" : "tr")] ?? null
}
// live captions: a speaker typing out sentences, partial words first
const LIVE = ["Canlı yayına hoş geldiniz.", "Şimdi saat dokuzu gösteriyor.", "Birazdan haberlere geçiyoruz."]
const liveFeed = (push: (m: { text: string; final: boolean; id: number }) => void) => {
  let line = 0, word = 0, stop = false
  const step = () => {
    if (stop) return
    const words = LIVE[line % LIVE.length]!.split(" ")
    word++
    push({ id: line, text: words.slice(0, word).join(" "), final: word >= words.length })
    if (word >= words.length) { word = 0; line++ }
    timer = setTimeout(step, word ? 380 : 900)
  }
  let timer = setTimeout(step, 400)
  return () => { stop = true; clearTimeout(timer) }
}
const COLORS: Record<string, string> = { white: "#ffffff", yellow: "#fff35c", cyan: "#62e3ff" }

type V = { lang: string; second: string; speakers: string; sdh: boolean; panel: boolean; size: number; color: string; opacity: number; edge: string; position: string; animation: string; hints: string; speak: string; avoid: boolean; live: boolean; motion: boolean }

export default function CaptionOverlayDemo(props: { values: V }) {
  const player = mediaPlayer(null, { duration: 12, manager: false })
  onCleanup(() => player.dispose())
  let $broken = false
  const attach = (v: HTMLVideoElement) => { player.attach(v); void player.play().catch(() => {}) }
  return <div class="sc-col">
    <div sx={{ radius: 3 }} style={{ position: "relative", overflow: "hidden", aspectRatio: "16 / 9", width: "100%", maxWidth: "44rem", background: "linear-gradient(160deg, #f6c177 0%, #6d8bff 45%, #142038 100%)" }}>
      {() => ($broken ? null : <video src="/media/video.webm" muted loop playsinline autoplay ref={attach}
        on:error={() => { $broken = true; player.attach(null); void player.play() }} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />)}
      {() => (props.values.avoid ? <div aria-hidden="true" style={{ position: "absolute", left: "0", right: "0", top: "78%", height: "14%", background: "linear-gradient(90deg, #c8102e 0 30%, rgb(10 18 40 / .85) 30%)", color: "#fff", display: "flex", alignItems: "center", gap: "1rem", padding: "0 3%", font: "700 clamp(10px, 2.4cqi, 18px)/1 system-ui" }}><span>SON DAKİKA</span><span style={{ fontWeight: "500" }}>Saat dokuzda gün doğdu</span></div> : null)}
      {() => {
        const v = props.values
        const look = v.panel ? undefined : { size: v.size / 100, color: COLORS[v.color] ?? "#ffffff", opacity: v.opacity / 100, edge: v.edge as "none", position: v.position as "bottom" }
        return <CaptionOverlay player={player} tracks={TRACKS} lang={v.lang} secondLang={v.second === "none" || v.lang === "off" ? null : v.second}
          speakers={v.speakers === "off" ? false : v.speakers as "chip"} sdh={v.sdh} settings={look} storageKey="sc-captions"
          animation={v.animation as "fade"} motion={v.motion} live={v.live ? liveFeed : null} liveLines={2}
          avoid={v.avoid ? [{ x: 0, y: 0.78, w: 1, h: 0.14 }] : null}
          dictionary={v.hints === "off" ? undefined : dictionary} hints={v.hints === "off" ? undefined : v.hints as "popover"}
          speak={v.speak === "off" ? false : undefined} sayButton={v.speak !== "off" && v.hints !== "off"} />
      }}
    </div>
    <div class="sc-row">
      <PlayButton player={player} size="sm" />
      <span class="m-muted">{() => ($broken ? "Klip bulunamadı: zaman yine akıyor" : "HADİ · bir gün, 12 saniye")}</span>
    </div>
    {() => (props.values.panel ? <CaptionSettings storageKey="sc-captions" preview="Gün doğuyor; saat dokuzu gösteriyor." /> : null)}
  </div>
}

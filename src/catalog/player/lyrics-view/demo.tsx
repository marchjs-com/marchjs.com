// Showcase stage for LyricsView: "Mavi Saat", a duet we wrote ourselves (no copyrighted lyrics), on a virtual clock
// of the motion engine (global speed and "Stop all" reach it). Play / pause / start over; a click on a line seeks.
// Every option of the card reaches the view: look, animation, breaks, translation, romanization, size, contrast, motion,
// plain mode, duet sides and the beat accent.
import { LyricsView } from "march/components/player/lyrics-view";
import { Button } from "march/components/actions/button";
import { play as playIcon, pause as pauseIcon, rotateCcw } from "march/icons";
import { onCleanup } from "march";
import { onFrame } from "march/motion";
import type { Cue, CueTrack } from "march/captions";

export const code = `<LyricsView player={player} src="/media/melody.lrc" />
<LyricsView track={track} time={$t} onSeek={(s) => ($t = s)} look="scroll" animation="ball" breaks="countdown"
  speakers={{ F: { color: "brand-pink" }, M: { color: "brand-blue", side: "end" } }} romanization />`

// one line: text, start, end, and what else it has (speaker, translation, word times as [start, text] pairs…)
const line = (start: number, end: number, text: string, o: Partial<Cue> & { w?: [number, string][] } = {}): Cue => {
  const { w, ...rest } = o
  return { start, end, text, kind: "lyric", ...rest, ...(w ? { words: w.map(([s, x], i) => ({ start: s, end: w[i + 1]?.[0] ?? end - 0.6, text: x })) } : {}) }
}
const LENGTH = 47
export const TRACK: CueTrack = {
  lang: "tr", meta: { title: "Mavi Saat", artist: "HADİ Akustik" },
  cues: [
    line(1, 5, "Gece mavi, şehir susar", { speaker: "F", translation: "The night is blue, the city falls silent",
      w: [[1, "Gece "], [1.6, "ma"], [1.9, "vi, "], [2.4, "şe"], [2.7, "hir "], [3.1, "su"], [3.5, "sar"]] }),
    line(5, 9, "Pencerede bir ışık yanar", { speaker: "M", translation: "A light comes on in the window" }),
    line(9, 13, "Sen bir şarkı söyle bana", { speaker: "F", translation: "Sing me a song" }),
    line(10.6, 12.4, "(söyle bana)", { kind: "background", translation: "(sing to me)" }),
    line(13, 17, "Ben eşlik ederim yavaşça", { speaker: "M", translation: "I will softly sing along" }),
    { start: 17, end: 24, text: "", kind: "instrumental" },
    line(24, 28, "Yıldızlar iner sokağa", { speaker: "F", translation: "The stars come down to the street" }),
    line(28, 32, "星がおりてくる", { speaker: "G", lang: "ja", romanized: "hoshi ga orite kuru", translation: "Yıldızlar iniyor" }),
    line(32, 36, "Adımız yazılır duvara", { speaker: "M", translation: "Our names are written on the wall" }),
    line(36, 40, "Bu gece bizim, bu şarkı bizim", { speaker: "D", translation: "Tonight is ours, this song is ours" }),
    line(38.2, 39.8, "(bizim, bizim)", { kind: "background", translation: "(ours, ours)" }),
    line(40, 45, "Sabah olsa da sönmez içimiz", { speaker: "D", translation: "Even at dawn our light stays on" }),
  ],
}
const SOLO = { F: { side: "start" as const }, M: { side: "start" as const }, G: { side: "start" as const }, D: { side: "start" as const } }
const DUET = { F: { color: "brand-pink" as const }, M: { color: "brand-blue" as const, side: "end" as const }, G: { color: "brand-purple" as const, side: "center" as const }, D: { color: "brand-gold" as const, side: "center" as const } }

type V = { look: string; animation: string; breaks: string; translation: boolean; romanization: boolean; size: string; contrast: boolean; motion: boolean; plain: boolean; duet: boolean; beat: boolean }

export default function LyricsViewDemo(props: { values: V }) {
  let $t = 0
  let $playing = true
  // the virtual clock: seconds on the engine's frames; the song loops
  onCleanup(onFrame((_now, dt) => { if ($playing) $t = ($t + dt / 1000) % LENGTH }))
  // a soft 92 BPM pulse for the beat accent
  const beat = () => { const ph = ($t * 92 / 60) % 1; return $playing ? Math.pow(1 - ph, 3) : 0 }
  const clock = () => { const s = Math.floor($t); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` }
  return <div class="sc-col">
    <div class="sc-row">
      <Button size="sm" icon={() => ($playing ? pauseIcon : playIcon)} pressed={() => $playing} on:click={() => { $playing = !$playing }}>{() => ($playing ? "Duraklat" : "Çal")}</Button>
      <Button size="sm" variant="ghost" icon={rotateCcw} on:click={() => { $t = 0; $playing = true }}>Baştan</Button>
      <span class="m-muted">Mavi Saat · HADİ Akustik · {clock}</span>
    </div>
    {() => {
      const v = props.values
      return <LyricsView track={TRACK} time={() => $t} onSeek={(s: number) => { $t = s }}
        look={v.look as "stage"} animation={v.animation as "fill"} breaks={v.breaks === "off" ? false : v.breaks as "notes"}
        translation={v.translation} romanization={v.romanization} size={v.size as "md"} contrast={v.contrast} motion={v.motion} plain={v.plain}
        speakers={v.duet ? DUET : SOLO} beat={v.beat ? beat : undefined} style={{ height: v.look === "single" || v.look === "strip" ? undefined : "24rem" }} />
    }}
  </div>
}

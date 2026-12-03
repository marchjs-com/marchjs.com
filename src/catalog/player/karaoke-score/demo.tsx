// Showcase stage for KaraokeScore: the site's synthesized /media/melody.wav ("Birlikte söyle", our own words in
// /media/melody.lrc) on a real player (march/av), its lead melody as the note track, and a demo singer (march/av/pitch
// demoSinger: a synthesized voice that follows the melody with small errors, run through the real pitch detector), so
// the lane, the score, the streak, the line ratings and the summary all work without a microphone. Every option of the
// card reaches the component; "yok" leaves the microphone button (requestSource={() => audioSource("mic")} from march/audio
// is wired here once march/audio is released).
import { KaraokeScore } from "march/components/player/karaoke-score"
import { PlayButton } from "march/components/player/play-button"
import { TimeDisplay } from "march/components/player/time-display"
import { mediaPlayer } from "march/av"
import { demoSinger, parseNoteTrack } from "march/av/pitch"
import { onCleanup } from "march"
import { MELODY } from "./playground.ts"

export const code = `const melody = parseNoteTrack(MELODY)              // "bpm 120\n@4 A4:.5 C5:.5 E5:.5 …"
const singer = demoSinger({ notes: melody, time: () => player.time() })
<KaraokeScore player={player} notes={melody} source={singer} lyricsSrc="/media/melody.lrc" />
<KaraokeScore player={player} notes={melody} lyricsSrc="/media/melody.lrc" requestSource={() => audioSource("mic")} />`

const NOTES = parseNoteTrack(MELODY)
type V = { singer: string; difficulty: string; lyrics: string; window: number; trace: boolean; noteNames: boolean; octaveFree: boolean; counter: boolean; streak: boolean; rating: boolean; summary: boolean; motion: boolean }
const SINGERS: Record<string, { cents: number; miss: number; octave: number; seed: number }> = {
  good: { cents: 14, miss: 0.06, octave: 0, seed: 3 },
  shaky: { cents: 45, miss: 0.3, octave: 0, seed: 11 },
  low: { cents: 18, miss: 0.08, octave: -1, seed: 5 },
}

export default function KaraokeScoreDemo(props: { values: V }) {
  const player = mediaPlayer(null, { manager: false })
  onCleanup(() => player.dispose())
  return <div class="sc-col" style={{ width: "100%", maxWidth: "46rem" }}>
    <audio src="/media/melody.wav" preload="auto" ref={(el: HTMLAudioElement) => player.attach(el)} />
    <div class="sc-row">
      <PlayButton player={player} size="sm" />
      <TimeDisplay player={player} size="sm" />
      <span class="m-muted">Birlikte söyle · melody.wav · sentezlenmiş</span>
    </div>
    {() => {
      const v = props.values
      const s = SINGERS[v.singer]
      const singer = s ? demoSinger({ notes: NOTES, time: () => player.time(), ...s }) : null
      singer?.start()
      return <KaraokeScore player={player} notes={NOTES} source={singer} difficulty={v.difficulty as "normal"}
        lyricsSrc={v.lyrics === "off" ? undefined : "/media/melody.lrc"} lyricsLook={v.lyrics === "single" ? "single" : "strip"}
        window={v.window} trace={v.trace} noteNames={v.noteNames} octaveFree={v.octaveFree}
        counter={v.counter} streak={v.streak} rating={v.rating} summary={v.summary} motion={v.motion} />
    }}
  </div>
}

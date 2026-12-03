// Showcase stage for TranscriptView: "Sesin Rengi", a 70-second episode we wrote (Ayşe and Mert, Whisper-like segments
// with speakers and word times) on a stand-in player whose time runs on the motion clock; or the site's synthesized
// /media/podcast-1.wav with its WebVTT (word times) on a real player (march/av). Click a word or a timestamp to seek,
// scroll away for the "back to now" chip, search "istanbul" (it finds "İstanbul'da"), turn on the word glosses of our
// tiny dictionary, press a paragraph's speaker to hear it read (the system voice). Every option reaches the view.
import { TranscriptView } from "march/components/player/transcript-view"
import { PlayButton } from "march/components/player/play-button"
import { TimeDisplay } from "march/components/player/time-display"
import { mediaPlayer } from "march/av"
import { onCleanup } from "march"
import { standInPlayer } from "../../media/stand-in-player.ts"
import { EPISODE, LENGTH, SPEAKERS, dictionary } from "./playground.ts"

export const code = `<TranscriptView player={player} src="/media/podcast-1.vtt" />
<TranscriptView player={player} track={episode} speakers={{ SPEAKER_00: { name: "Ayşe", avatar }, SPEAKER_01: { name: "Mert" } }} />
<TranscriptView time={$t} onSeek={(s) => ($t = s)} track={episode} highlight="paragraph" tools={["copy"]} query="istanbul" />`

type V = { source: string; speakers: string; avatars: boolean; timestamps: boolean; highlight: string; follow: boolean; search: boolean; query: string; tools: string; virtualize: boolean; gap: number; hints: string; speak: string; motion: boolean }

export default function TranscriptViewDemo(props: { values: V }) {
  const episode = standInPlayer(LENGTH, 0)
  void episode.play()
  const audio = mediaPlayer(null, { manager: false })
  onCleanup(() => audio.dispose())
  return <div class="sc-col">
    {() => {
      const v = props.values
      const real = v.source === "audio"
      const player = real ? audio : episode
      if (real) void episode.pause(); else { audio.pause(); void episode.play() }
      return <div class="sc-col" style={{ width: "100%", maxWidth: "46rem" }}>
        {real ? <audio src="/media/podcast-1.wav" preload="auto" ref={(el: HTMLAudioElement) => audio.attach(el)} /> : null}
        <div class="sc-row">
          <PlayButton player={player} size="sm" />
          <TimeDisplay player={player} size="sm" />
          <span class="m-muted">{real ? "podcast-1.wav · sentezlenmiş ses" : "Sesin Rengi · 1. bölüm"}</span>
        </div>
        <TranscriptView player={player} track={real ? undefined : EPISODE} src={real ? "/media/podcast-1.vtt" : undefined}
          speakers={real ? undefined : v.speakers === "names" ? SPEAKERS : v.speakers === "off" ? false : undefined}
          avatars={v.avatars} timestamps={v.timestamps} highlight={v.highlight === "off" ? false : v.highlight as "word"}
          follow={v.follow} search={v.search} query={v.query} gap={v.gap} virtualize={v.virtualize} motion={v.motion}
          tools={v.tools === "all" ? undefined : v.tools === "copy" ? ["copy"] : false} filename="sesin-rengi"
          dictionary={v.hints === "inline" ? dictionary : undefined} speak={v.speak === "off" ? false : undefined} sayButton={v.speak !== "off"} targetLang="en"
          style={{ "--m-tr-height": "26rem" }} />
      </div>
    }}
  </div>
}

// Showcase stage for Playlist: a queue of our own short tracks over a stand-in player (march/av, no element: time runs
// by itself). The list takes every option; play a row (click / Enter), drag the grip or press Alt+↑/↓ to reorder,
// Delete (or swipe on touch) removes with Undo. "Uzun liste" fills 300 rows: the sections become VirtualLists.
import { Playlist, type PlaylistControl } from "march/components/player/playlist"
import { PlayButton } from "march/components/player/play-button"
import { TimeDisplay } from "march/components/player/time-display"
import { mediaPlayer, queue, type MediaItem } from "march/av"
import { untrack } from "march"

export const code = `<Playlist queue={q} player={player} />
<Playlist bind:items={$lessons} bind:index={$i} repeatEach={3} controls={["repeat", "spaced"]} />
<Playlist queue={q} player={player} crossfade={6} curve="s-curve" row={(it, ctx) => <MyRow item={it} />} />`

const TRACKS: MediaItem[] = [
  { src: "/media/track-a.wav", title: "Sabah Kahvesi", artist: "Mavi Kuşlar", cover: "/media/cover-1.jpg", duration: 42 },
  { src: "/media/track-b.wav", title: "Vapur Düdüğü", artist: "Kadıköy Üçlüsü", cover: "/media/cover-2.jpg", duration: 37 },
  { src: "/media/track-c.wav", title: "Gece Treni", artist: "Ada Sesleri", cover: "/media/cover-3.jpg", duration: 51 },
  { src: "/media/podcast-1.wav", title: "Bölüm 1: Ses nasıl yolculuk eder?", artist: "Merak Podcast", cover: "/media/cover-4.jpg", duration: 64 },
  { src: "/media/track-a.wav", title: "Üsküdar'a Gider İken", artist: "Türkü (anonim)", duration: 45 },
  { src: "/media/track-b.wav", title: "Yağmur Sonrası", artist: "Mavi Kuşlar", cover: "/media/cover-2.jpg", duration: 39 },
]
const LONG: MediaItem[] = Array.from({ length: 300 }, (_, i) => ({ ...TRACKS[i % TRACKS.length]!, title: `${TRACKS[i % TRACKS.length]!.title} · ${i + 1}` }))
const CONTROLS: Record<string, boolean | PlaylistControl[]> = { all: true, basic: ["shuffle", "repeat"], study: ["repeat", "ab", "spaced"], none: false }

type V = { items: string; controls: string; sections: boolean; cover: boolean; equalizer: boolean; progress: boolean; tools: string; repeatEach: number; crossfade: number; motion: boolean; title: string }

export default function PlaylistDemo(props: { values: V }) {
  const player = mediaPlayer(null, { manager: false })
  const q = queue(TRACKS, { start: 1 })
  let shown = "short"
  return <div class="sc-col">
    <div class="sc-row sc-row-between">
      <PlayButton player={player} size="sm" variant="soft" />
      <strong>{() => q.current()?.title ?? ""}</strong>
      <TimeDisplay player={player} size="sm" />
    </div>
    {() => {
      const v = props.values
      untrack(() => { if (v.items !== shown) { shown = v.items; q.set(v.items === "long" ? LONG : TRACKS, 1) } })
      return <Playlist queue={q} player={player} controls={CONTROLS[v.controls] ?? true} sections={v.sections} cover={v.cover}
        equalizer={v.equalizer} progress={v.progress} tools={v.tools === "both" ? true : v.tools === "none" ? false : ["remove"]}
        repeatEach={v.repeatEach} crossfade={v.crossfade} motion={v.motion} title={v.title || false} />
    }}
  </div>
}

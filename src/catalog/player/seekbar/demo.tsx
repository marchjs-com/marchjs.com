// Showcase stage for Seekbar: a stand-in player (march/av, no element: time runs by itself) with chapters, a sprite
// of video thumbnails, a "most played" heat line and waveform peaks. The bar takes every option; hover it for the
// bubble (time, chapter, thumbnail), drag to scrub, use the arrow keys.
import { Seekbar, type SeekMark, type SeekRange } from "march/components/player/seekbar"
import { PlayButton } from "march/components/player/play-button"
import { TimeDisplay } from "march/components/player/time-display"
import { mediaPlayer } from "march/av"
import { untrack } from "march"
import type { ColorToken } from "march/theme"

export const code = `<Seekbar player={player} />
<Seekbar bind:value={$t} duration={245} chapters={chapters} marks={[{ time: 42, label: "En güzel yer" }]} />
<Seekbar player={player} live heatShow="always" thumbnail={(t) => ({ url: "/media/video-thumbs.jpg", x, y, w: 160, h: 90 })} />`

// 12 tiles of 160 × 90 in a 4 × 3 sprite, spread over the length
const tileFor = (length: number) => (t: number) => { const i = Math.min(11, Math.floor((t / length) * 12)); return { url: "/media/video-thumbs.jpg", x: (i % 4) * 160, y: Math.floor(i / 4) * 90, w: 160, h: 90 } }
// chapters, ranges and marks as shares of the length (the Süre option changes it)
const CHAPTERS = [[0, "Gün doğumu"], [0.24, "Yola çıkış"], [0.49, "Öğle"], [0.76, "Gece"]] as const
const HEAT = [0.2, 0.35, 0.3, 0.5, 0.95, 0.7, 0.4, 0.45, 0.6, 0.85, 0.55, 0.3, 0.25, 0.4, 0.3, 0.2]
const PEAKS = Array.from({ length: 96 }, (_, i) => 0.25 + 0.6 * Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)))
const ranges = (d: number): SeekRange[] => [{ start: 0, end: d * 0.06, kind: "intro", label: "Giriş" }, { start: d * 0.92, end: d, kind: "credits", label: "Jenerik" }]
const dots = (d: number): SeekMark[] => [{ time: d * 0.17, label: "En güzel yer" }, { time: d * 0.61, label: "Not: buradan başla", color: "brand-blue" }]
const faces = (d: number): SeekMark[] => [{ time: d * 0.3, label: "Ayşe: bu kısım çok iyi", avatar: "/media/cover-1.jpg" }, { time: d * 0.54, label: "Mert: 😮", avatar: "/media/cover-2.jpg" }, { time: d * 0.82, label: "Ece: tekrar tekrar", avatar: "/media/cover-3.jpg" }]

type V = { duration: number; chapters: boolean; ranges: boolean; marks: string; heat: string; thumbnail: boolean; peaks: boolean; loop: boolean; live: boolean; size: string; color: string; bubble: boolean }

export default function SeekbarDemo(props: { values: V }) {
  // one stand-in player; a new length loads the item again (the time starts over)
  const item = (d: number) => ({ src: "demo:journey", title: "Bir günün yolculuğu", duration: d, chapters: CHAPTERS.map(([at, title]) => ({ start: Math.round(at * d), title })), heat: HEAT, peaks: PEAKS })
  const player = mediaPlayer(item(245), { duration: 245 })
  let length = 245
  return <div class="sc-col">
    {() => {
      const v = props.values, d = v.duration
      untrack(() => {
        if (d !== length) { length = d; player.load(item(d)) }
        if (v.loop) player.setLoop(d * 0.3, d * 0.45); else player.setLoop(null, null)
      })
      return <div class="sc-col">
        <Seekbar player={player} chapters={v.chapters ? undefined : []} ranges={v.ranges ? ranges(d) : []}
          marks={v.marks === "dots" ? dots(d) : v.marks === "faces" ? faces(d) : v.marks === "both" ? [...dots(d), ...faces(d)] : []}
          heat={v.heat === "off" ? false : undefined} heatShow={v.heat === "always" ? "always" : "hover"}
          thumbnail={v.thumbnail ? tileFor(d) : false} peaks={v.peaks ? undefined : false} live={v.live} bubble={v.bubble}
          size={v.size as "md"} color={(v.color || undefined) as ColorToken | undefined} />
        <div class="sc-row sc-row-between">
          <PlayButton player={player} size="sm" variant="soft" />
          <TimeDisplay player={player} size="sm" />
        </div>
      </div>
    }}
  </div>
}

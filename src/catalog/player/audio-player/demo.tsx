// Showcase stage for AudioPlayer: one player takes every option. The look (variant) rebuilds it; the tracks are our own
// synthesized WAVs with our own covers (public/media). "voice" plays a voice message under a chat line, "now-playing"
// sings the melody with its lyrics, "mini" can dock at the bottom of the screen (sticky) and keeps playing when you
// leave the page.
import { AudioPlayer, closeStickyPlayer } from "march/components/player/audio-player"

export const code = `<AudioPlayer items={tracks} />
<AudioPlayer items={tracks} variant="vinyl" theme="cover" keys session />
<AudioPlayer item={message} variant="voice" bind:unheard={$fresh} />
<AudioPlayer player={appPlayer} variant="mini" sticky />`

const MUSIC = [
  { src: "/media/track-a.wav", title: "Sabah Kahvesi", artist: "Mavi Kuşlar", cover: "/media/cover-1.jpg" },
  { src: "/media/track-b.wav", title: "Vapur Düdüğü", artist: "Kadıköy Üçlüsü", cover: "/media/cover-2.jpg" },
  { src: "/media/track-c.wav", title: "Gece Treni", artist: "Ada Sesleri", cover: "/media/cover-3.jpg" },
]
const PODCAST = [
  { src: "/media/podcast-1.wav", title: "Bölüm 1: Ses nasıl yolculuk eder?", artist: "Merak Podcast", cover: "/media/cover-4.jpg",
    chapters: [{ start: 0, title: "Açılış" }, { start: 4, title: "Dalgalar" }, { start: 10, title: "Kapanış" }] },
  { src: "/media/podcast-2.wav", title: "Bölüm 2: Kulağın içinde", artist: "Merak Podcast", cover: "/media/cover-4.jpg" },
]
const MELODY = [{ src: "/media/melody.wav", title: "Birlikte söyle", artist: "March", cover: "/media/cover-2.jpg",
  chapters: [{ start: 0, title: "Giriş" }, { start: 2, title: "Kıta" }, { start: 10, title: "Ara" }, { start: 12, title: "Nakarat" }] }, ...MUSIC]
const VOICE = [{ src: "/media/voice.wav", title: "Deniz", artist: "Deniz", peaks: Array.from({ length: 44 }, (_, i) => 0.2 + 0.8 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23))) }]

type V = { variant: string; source: string; theme: string; size: string; sticky: boolean; controls: string; skip: number; lyrics: boolean; unheard: boolean; motion: boolean; region: string }

export default function AudioPlayerDemo(props: { values: V }) {
  let $unheard = true
  return <div class="sc-col">
    {() => {
      const v = props.values
      closeStickyPlayer("showcase")
      $unheard = v.unheard
      const items = v.variant === "voice" ? VOICE : v.variant === "now-playing" ? MELODY : v.source === "podcast" ? PODCAST : MUSIC
      const skip = v.skip === 0 ? { skipBack: 0, skipForward: 0 } : v.skip === 15 ? { skipBack: 15, skipForward: 15 } : {}
      const player = <AudioPlayer items={items} variant={v.variant as "full"} theme={v.theme as "cover"} size={v.size as "m"}
        sticky={v.variant === "mini" && v.sticky ? "showcase" : undefined}
        controls={v.controls === "all" ? undefined : v.controls === "basic" ? ["seek", "time", "prev", "next"] : false} {...skip}
        lyrics={v.lyrics ? "/media/melody.lrc" : false} bind:unheard={$unheard} motion={v.motion} labels={{ region: v.region }} />
      if (v.variant === "voice") return <div class="sc-col" sx={{ gap: 2 }}>
        <small>Deniz · 14:02 {() => ($unheard ? "· yeni" : "· dinlendi")}</small>
        {player}
      </div>
      if (v.variant === "mini" && v.sticky) return <div class="sc-col"><small>Mini oynatıcı ekranın altında: başka sayfaya geçince de çalar; × kapatır.</small>{player}</div>
      return player
    }}
  </div>
}

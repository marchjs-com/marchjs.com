// Showcase stage for VideoPlayer: the site's own clips (/media/video.webm, /media/hadi-waves.webm) with the Turkish and
// English WebVTT captions, WebVTT chapters and a thumbnail sprite (made by site-infra). Every option reaches the player:
// clip, caption language, chapters / thumbnails / ranges / marks on the Seekbar, chrome and controls, idle time,
// gestures, box shape and fit, the overlay / panel / end slots and motion. A missing clip shows the player's own error.
import { VideoPlayer, type VideoControl, type VideoHandle } from "march/components/player/video-player"
import { Button } from "march/components/actions/button"
import { usePlayer } from "march/av"
import type { CaptionTrackRef } from "march/components/player/caption-overlay"

export const code = `<VideoPlayer src="/media/video.webm" title="Bir gün, 12 saniye"
  tracks={[{ lang: "tr", label: "Türkçe", src: "/media/video.tr.vtt", default: true }, { lang: "en", label: "English", src: "/media/video.en.vtt" }]}
  chapters="/media/video.chapters.vtt" thumbnails="/media/video-thumbs.vtt"
  ranges={[{ start: 0, end: 1.5, kind: "intro", label: "Açılış" }]} marks={[{ time: 6, label: "En güzel an" }]} />
<VideoPlayer src={src} overlay={(p) => <SkipIntro player={p} />} panel={<Chapters />} end={<UpNext />} onReady={(p) => …} />`

const TRACKS: CaptionTrackRef[] = [
  { lang: "tr", label: "Türkçe", src: "/media/video.tr.vtt", default: true },
  { lang: "en", label: "English", src: "/media/video.en.vtt" },
]
const CLIPS: Record<string, { src: string; title: string }> = {
  day: { src: "/media/video.webm", title: "Bir gün, 12 saniye" },
  waves: { src: "/media/hadi-waves.webm", title: "HADİ dalgaları" },
}
const MINIMAL: VideoControl[] = ["play", "seek", "time", "fullscreen"]

// overlay slot: a part that finds the player by itself (usePlayer) and hides with the chrome
function SkipIntro() {
  const p = usePlayer()
  return <div style={{ position: "absolute", insetInlineEnd: "1rem", bottom: "4.5rem" }} class="m-vp-hide-idle">
    {() => (p && p.time() < 1.5 ? <Button size="sm" variant="secondary" on:click={() => p.seek(1.5)}>Girişi atla</Button> : null)}
  </div>
}
// panel slot: the chapters as a list that seeks
function Chapters(props: { player: VideoHandle }) {
  const list = [{ t: 0, title: "Gün doğumu" }, { t: 4, title: "Öğle" }, { t: 8, title: "Gece" }]
  return <div sx={{ flex: "col", gap: 1, p: 2 }}>
    <strong>Bölümler</strong>
    {list.map((c) => <Button size="sm" variant="ghost" on:click={() => props.player.seek(c.t)}>{`${c.t}s · ${c.title}`}</Button>)}
  </div>
}
// end slot: replay
const UpNext = (p: VideoHandle) => <div sx={{ flex: ["col", "center"], gap: 2 }}>
  <strong>Bitti — bir daha?</strong>
  <Button on:click={() => { p.seek(0); void p.play() }}>Baştan izle</Button>
</div>

type V = { clip: string; lang: string; chapters: boolean; thumbnails: boolean; ranges: boolean; marks: boolean; chrome: boolean; controls: string; idleMs: number; gestures: boolean; aspect: string; fit: string; overlay: boolean; panel: boolean; end: boolean; motion: boolean }

export default function VideoPlayerDemo(props: { values: V }) {
  return <div class="sc-col" style={{ maxWidth: "48rem", width: "100%" }}>
    {() => {
      const v = props.values, clip = CLIPS[v.clip] ?? CLIPS.day!
      return <VideoPlayer src={clip.src} title={clip.title} tracks={TRACKS} lang={v.lang === "off" ? null : v.lang} muted
        chapters={v.chapters ? "/media/video.chapters.vtt" : []} thumbnails={v.thumbnails ? "/media/video-thumbs.vtt" : false}
        ranges={v.ranges ? [{ start: 0, end: 1.5, kind: "intro", label: "Açılış" }, { start: 11, end: 12, kind: "credits", label: "Kapanış" }] : []}
        marks={v.marks ? [{ time: 6, label: "En güzel an" }, { time: 9, label: "Ece: yıldızlar!", avatar: "/media/cover-3.jpg" }] : []}
        chrome={v.chrome} controls={v.controls === "minimal" ? MINIMAL : true} idleMs={v.idleMs} gestures={v.gestures}
        aspect={v.aspect} fit={v.fit as "contain"} motion={v.motion}
        overlay={v.overlay ? () => <SkipIntro /> : null} panel={v.panel ? (p: VideoHandle) => <Chapters player={p} /> : null} end={v.end ? UpNext : undefined} />
    }}
  </div>
}

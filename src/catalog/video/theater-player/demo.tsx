// Showcase stage for TheaterPlayer: three videos of the site's own media (the 12-second clip and the HADİ waves), the
// first with chapters and timestamped comments. The theater button (or T) widens the player; the queue's Autoplay
// switch and Up next run at the end. Every option reaches a prop.
import { TheaterPlayer, type TheaterItem } from "march/components/video/theater-player"
import { CLIP, TRACKS } from "../data.ts"

export const code = `<TheaterPlayer items={videos} bind:theater={$wide} me={{ name: "Sen" }}
  onComment={(text, s, video) => post(video.id, text, s)} />`

export const VIDEOS: TheaterItem[] = [
  { id: "gun", title: "Bir gün, 12 saniye", src: CLIP, poster: "/media/dusk.jpg", channel: "HADİ Stüdyo", duration: 12, tracks: TRACKS, thumbnails: "/media/video-thumbs.vtt",
    chapters: [{ start: 0, end: 4, title: "Gün doğumu" }, { start: 4, end: 8, title: "Öğle" }, { start: 8, end: 12, title: "Gece" }],
    comments: [{ time: 2, text: "Bu ışık çok güzel", name: "Ayşe", avatar: "/media/cover-1.jpg" }, { time: 6.5, text: "Daireler 😍", name: "Mert", avatar: "/media/cover-2.jpg" }, { time: 10, text: "Yıldızlar!", name: "Ece", avatar: "/media/cover-3.jpg" }] },
  { id: "dalga", title: "HADİ dalgaları", src: "/media/hadi-waves.webm", poster: "/media/hadi-waves.jpg", channel: "HADİ Stüdyo", duration: 8 },
  { id: "gun2", title: "Bir gün, yeniden", src: CLIP, poster: "/media/cover-4.jpg", channel: "Kısa filmler", duration: 12 },
]

export interface TheaterPlayerValues { theater: boolean; autoplay: boolean; chapters: boolean; queue: boolean; comments: boolean; marks: boolean; upNext: boolean; motion: boolean }

export default function TheaterPlayerDemo(props: { values: TheaterPlayerValues }) {
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <TheaterPlayer items={VIDEOS} theater={v.theater} autoplay={v.autoplay} player={{ muted: true }} me={{ name: "Sen" }} onComment={() => {}} motion={v.motion}
        parts={{ chapters: v.chapters, queue: v.queue, comments: v.comments, marks: v.marks, upNext: v.upNext }} />
    }}
  </div>
}

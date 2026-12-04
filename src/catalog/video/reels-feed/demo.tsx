// Showcase stage for ReelsFeed: four reels of the site's own clips in a phone-shaped box. Scroll or swipe to the next,
// tap to pause, double tap to like; one unmute for the whole feed. Every option reaches a prop.
import { ReelsFeed, type Reel } from "march/components/video/reels-feed"
import { CLIP } from "../data.ts"

export const code = `<ReelsFeed items={reels} onLike={(r, on) => like(r.id, on)} onComment={(r) => openComments(r)} height="100dvh" />`

export const REELS: Reel[] = [
  { id: "r1", src: CLIP, poster: "/media/dusk.jpg", author: { name: "ayse.cizer", avatar: "/media/cover-1.jpg", verified: true }, caption: "Bir günü 12 saniyeye sığdırdım ☀️🌙 #zaman #kısafilm", music: "Saat tıkırtısı · özgün ses", likes: 12800, comments: 342 },
  { id: "r2", src: "/media/hadi-waves.webm", poster: "/media/hadi-waves.jpg", author: { name: "mert.dalga", avatar: "/media/cover-2.jpg" }, caption: "Dalgaların ritmi 🌊", likes: 5400, comments: 88 },
  { id: "r3", src: CLIP, poster: "/media/cover-3.jpg", author: { name: "ece.geometri", avatar: "/media/cover-3.jpg" }, caption: "Yeşil geometri denemesi, sesi açın!", likes: 980, comments: 21, liked: true },
  { id: "r4", src: "/media/hadi-waves.webm", poster: "/media/cover-4.jpg", author: { name: "kaan.halkalar", avatar: "/media/cover-4.jpg", verified: true }, caption: "Mor halkalar 💜", likes: 230400, comments: 4100 },
]

export interface ReelsFeedValues { actions: boolean; author: boolean; caption: boolean; music: boolean; progress: boolean; doubleTapLike: boolean; loop: boolean; muteButton: boolean; motion: boolean }

export default function ReelsFeedDemo(props: { values: ReelsFeedValues }) {
  return <div class="sc-col" style={{ alignItems: "center", width: "100%" }}>
    {() => {
      const v = props.values
      return <div style={{ width: "min(22rem, 100%)", borderRadius: "1.25rem", overflow: "hidden" }}>
        <ReelsFeed items={REELS} height="36rem" actions={v.actions} author={v.author} caption={v.caption} music={v.music} progress={v.progress} doubleTapLike={v.doubleTapLike}
          loop={v.loop} muteButton={v.muteButton} remember={false} motion={v.motion ? undefined : false} />
      </div>
    }}
  </div>
}

// Showcase stage for StreamPlayer: a made-up series (two seasons of the site's own 12-second clip, src/catalog/video/
// data.ts) in the streaming player. Skip intro shows from 0.5 to 3.5 s, Up next comes in the credits (9 s) while the
// picture shrinks aside, the episodes and audio / subtitles panels open from the bar. Every option reaches a prop.
import { StreamPlayer } from "march/components/video/stream-player"
import { SEASONS, WATCHED } from "../data.ts"

export const code = `<StreamPlayer title="Kuzey Işığı" seasons={seasons} resume={(it) => saved[it.id]}
  onProgress={(it, s) => (saved[it.id] = s)} onBack={() => history.back()} />`

export interface StreamPlayerValues { resume: boolean; upNextSeconds: number; stillWatchingAfter: number; autoplayNext: boolean; skip: boolean; upNext: boolean; shrink: boolean; episodes: boolean; tracks: boolean; rating: boolean; buffering: boolean; back: boolean; motion: boolean }

export default function StreamPlayerDemo(props: { values: StreamPlayerValues }) {
  return <div class="sc-col" style={{ maxWidth: "52rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <StreamPlayer title="Kuzey Işığı" seasons={SEASONS} player={{ muted: true }} upNextSeconds={v.upNextSeconds} autoplayNext={v.autoplayNext}
        stillWatchingAfter={v.stillWatchingAfter} resume={v.resume ? (it) => (it.id === "s1e2" ? 4.2 : 0) : undefined} progress={(it) => WATCHED[String(it.id)] ?? 0}
        current={v.resume ? "s1e2" : undefined} onBack={v.back ? () => {} : undefined} motion={v.motion}
        parts={{ skip: v.skip, upNext: v.upNext, shrink: v.shrink, episodes: v.episodes, tracks: v.tracks, rating: v.rating, buffering: v.buffering }} />
    }}
  </div>
}

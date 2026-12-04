// Showcase stage for EpisodeList: the made-up series' two seasons (src/catalog/video/data.ts), the first episode
// watched, the second half watched and playing. A pick plays it here. Every option reaches a prop.
import { EpisodeList, type Episode } from "march/components/video/episode-list"
import { SEASONS, WATCHED } from "../data.ts"

export const code = `<EpisodeList seasons={seasons} current={playingId} progress={(e) => watched[e.id]} onPick={(e) => play(e)} />
<EpisodeList items={lessons} mode="lessons" completed={(l) => done.has(l.id)} layout="compact" />`

export interface EpisodeListValues { mode: string; layout: string; thumbnails: boolean; synopsis: boolean; duration: boolean; picker: boolean; nowPlaying: boolean; inverse: boolean; motion: boolean }

export default function EpisodeListDemo(props: { values: EpisodeListValues }) {
  let $current: string | number = "s1e2"
  return <div class="sc-col" style={{ maxWidth: "40rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <div style={{ padding: v.inverse ? "1rem" : "0", borderRadius: "1rem", background: v.inverse ? "var(--m-scrim)" : "transparent" }}>
        <EpisodeList seasons={SEASONS} current={() => $current} progress={(e: Episode) => WATCHED[String(e.id)] ?? 0} completed={v.mode === "lessons" ? (e: Episode) => WATCHED[String(e.id)] === 1 : undefined}
          mode={v.mode as "episodes"} layout={v.layout as "rows"} thumbnails={v.thumbnails} synopsis={v.synopsis} duration={v.duration} picker={v.picker} nowPlaying={v.nowPlaying}
          inverse={v.inverse} motion={v.motion ? undefined : false} onPick={(e: Episode) => { $current = e.id }} />
      </div>
    }}
  </div>
}

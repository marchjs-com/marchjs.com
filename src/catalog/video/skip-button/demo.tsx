// Showcase stage for SkipButton: the site's clip in a VideoPlayer with an intro (0.5–4 s) and credits (9–12 s). The
// pill shows while the time is inside a range, its fill shows what is left, a press jumps to the range's end.
import { VideoPlayer, type VideoHandle } from "march/components/player/video-player"
import { SkipButton, type SkipRange } from "march/components/video/skip-button"
import { CLIP } from "../data.ts"

export const code = `<SkipButton player={player} ranges={[{ start: 12, end: 74, kind: "intro" }, { start: 2520, end: 2580, kind: "credits" }]} />
<VideoPlayer src={src} overlay={(p) => <SkipButton player={p} ranges={item.skip} hide={["credits"]} />} />`

const RANGES: SkipRange[] = [{ start: 0.5, end: 4, kind: "intro" }, { start: 9, end: 12, kind: "credits" }]

export interface SkipButtonValues { placement: string; look: string; fill: boolean; icon: boolean; hideCredits: boolean; label: string; motion: string }

export default function SkipButtonDemo(props: { values: SkipButtonValues }) {
  return <div class="sc-col" style={{ maxWidth: "44rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <VideoPlayer src={CLIP} title="Bir gün" muted autoplay loop ranges={RANGES} overlay={(p: VideoHandle) => <SkipButton player={p} ranges={RANGES}
        placement={v.placement as "bottom-end"} look={v.look as "glass"} fill={v.fill} icon={v.icon ? undefined : false} hide={v.hideCredits ? ["credits"] : []}
        labels={v.label ? { intro: v.label } : undefined} motion={v.motion === "none" ? false : (v.motion as "slide")} />} />
    }}
  </div>
}

// Showcase stage for SpriteAnimation: the twelve frames of a video's thumbnail sheet (4 × 3 tiles of 160 × 90) played
// as an animation. The options change the frame rate, the mode, when it plays and the scale; the strip shows the frame.
import { SpriteAnimation } from "march/components/animation/sprite-animation"
import { appUrl } from "march/base"

export const code = `<SpriteAnimation src="/sheet.jpg" frameWidth={160} frameHeight={90} frames={12} columns={4} fps={6} />`

type V = { fps: number; mode: string; trigger: string; scale: number }

export default function SpriteAnimationDemo(props: { values: V }) {
  let $frame = 0
  return <div class="sc-col" sx={{ gap: 2 }} style={{ alignItems: "center" }}>
    <span class="sc-strip-label" aria-live="polite">{() => `Kare ${$frame + 1} / 12`}</span>
    {() => {
      const v = props.values
      return <SpriteAnimation src={appUrl("media/video-thumbs.jpg")} frameWidth={160} frameHeight={90} frames={12} columns={4} fps={v.fps}
        mode={v.mode as "loop"} trigger={v.trigger === "hover" ? "hover" : "visible"} scale={v.scale} bind:frame={$frame} label="Videonun kareleri" />
    }}
  </div>
}

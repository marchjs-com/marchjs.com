// Showcase stage for PipButton: a cooking video that keeps playing in a small floating window while you read the
// recipe. The button follows the window's own close; where picture in picture is not available it says so. The
// options change what happens then and the look.
import { PipButton } from "march/components/device/pip-button"
import { appUrl } from "march/base"

export const code = `<PipButton video={() => videoEl} />`

type V = { unsupported: string; variant: string }

export default function PipButtonDemo(props: { values: V }) {
  let $video: HTMLVideoElement | null = null
  let $inside = false
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => ($inside ? "Video yüzen pencerede" : "Video sayfada")}</span>
    <div sx={{ radius: 3 }} style={{ position: "relative", overflow: "hidden", background: "black" }}>
      <video bind:this={$video} src={appUrl("media/video.webm")} controls muted playsinline style={{ display: "block", width: "100%" }} />
      <div style={{ position: "absolute", insetBlockStart: "8px", insetInlineEnd: "8px" }}>
        {() => {
          const v = props.values
          return <PipButton video={() => $video} unsupported={v.unsupported === "hide" ? "hide" : "disable"} variant={v.variant as "secondary"} onChange={(x: boolean) => { $inside = x }} />
        }}
      </div>
    </div>
  </div>
}

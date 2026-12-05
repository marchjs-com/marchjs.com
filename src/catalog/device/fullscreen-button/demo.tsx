// Showcase stage for FullscreenButton: a photo card that goes full screen (or the whole page). Escape brings it back and
// the button follows. The options change the target, what happens where full screen is not available and the look.
import { FullscreenButton } from "march/components/device/fullscreen-button"
import { Picture } from "march/ui"
import { appUrl } from "march/base"

export const code = `<FullscreenButton target="#photo" />`

type V = { target: string; unsupported: string; variant: string }

export default function FullscreenButtonDemo(props: { values: V }) {
  let $full = false
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => ($full ? "Tam ekranda (Escape ile çıkın)" : "Sayfada")}</span>
    <div id="fs-demo-photo" sx={{ radius: 3 }} style={{ position: "relative", overflow: "hidden", background: "var(--m-surface-2)" }}>
      <Picture src={appUrl("media/dusk.jpg")} alt="Akşam gökyüzü" width={640} height={360} />
      <div style={{ position: "absolute", insetBlockStart: "8px", insetInlineEnd: "8px" }}>
        {() => {
          const v = props.values
          return <FullscreenButton target={v.target === "page" ? undefined : "#fs-demo-photo"} unsupported={v.unsupported === "hide" ? "hide" : "disable"}
            variant={v.variant as "secondary"} onChange={(f: boolean) => { $full = f }} />
        }}
      </div>
    </div>
  </div>
}

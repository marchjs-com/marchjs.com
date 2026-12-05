// Showcase stage for ShapeMorph: a profile photo whose outline flows from shape to shape while it is on screen, or
// turns into a flower when the pointer is over it. The options change the mode, the content, the speed and the colour.
import { ShapeMorph } from "march/components/animation/shape-morph"
import { Picture } from "march/ui"
import { appUrl } from "march/base"

export const code = `<ShapeMorph shapes={["circle", "blob", "flower", "star"]}><Picture src={photo} alt="" /></ShapeMorph>`

type V = { mode: string; content: string; interval: number; color: string }

export default function ShapeMorphDemo(props: { values: V }) {
  let $shape = "circle"
  return <div class="sc-col" sx={{ gap: 2 }} style={{ alignItems: "center" }}>
    <span class="sc-strip-label" aria-live="polite">{() => `Şekil: ${$shape}`}</span>
    {() => {
      const v = props.values
      const hover = v.mode === "hover"
      return <ShapeMorph size={180} shapes={["circle", "blob", "flower", "star", "hexagon"]} shape={hover ? "circle" : undefined} hover={hover ? "flower" : undefined}
        interval={v.interval} color={v.color as "primary"} onShape={(s: string) => { $shape = s }}>
        {v.content === "photo" ? <Picture src={appUrl("media/dusk.jpg")} alt="" /> : null}
      </ShapeMorph>
    }}
  </div>
}

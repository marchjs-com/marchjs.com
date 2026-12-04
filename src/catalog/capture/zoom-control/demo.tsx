// Showcase stage for ZoomControl: the pills over the drawn viewfinder zoom the picture; press and drag a pill for the
// fine dial, arrows step it, two fingers pinch the picture (pinchZoom). Every option reaches a prop.
import { ZoomControl, pinchZoom } from "march/components/capture/zoom-control"
import { finder, FRAME } from "../stage.ts"

export const code = `<ZoomControl value={$zoom} onChange={(z) => $zoom = z} levels={[0.5, 1, 2, 3]} max={10} />
pinchZoom(viewfinder, { get: () => $zoom, set: (z) => $zoom = z, max: 10 })`

export interface ZoomControlValues { levels: string; max: number; dial: boolean; motion: boolean }

export default function ZoomControlDemo(props: { values: ZoomControlValues }) {
  let $zoom = 1
  const pic = finder("street")
  const lv = () => (props.values.levels === "pro" ? [0.5, 1, 2, 5] : [1, 2, 3])
  return <div style={FRAME} ref={(el: HTMLElement) => { pinchZoom(el, { get: () => $zoom, set: (z: number) => { $zoom = z }, min: () => lv()[0], max: () => props.values.max }) }}>
    <div style={{ position: "absolute", inset: "0", transform: `scale(${Math.max(1, $zoom)})`, transition: "transform .12s linear" }}>{pic}</div>
    <div style={{ position: "absolute", insetInline: "0", insetBlockEnd: "1rem", display: "flex", justifyContent: "center", color: "#fff" }}>
      {() => {
        const v = props.values
        return <ZoomControl value={() => $zoom} onChange={(z: number) => { $zoom = z }} levels={lv()} min={lv()[0]} max={v.max} dial={v.dial} motion={v.motion ? undefined : false} />
      }}
    </div>
  </div>
}

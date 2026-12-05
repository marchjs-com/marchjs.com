// Showcase stage for SpiritLevel: hang a frame straight. In "deneme" drag the level (or use the arrow keys, Home levels
// it): the bubble runs to the high side and glows when level. "Cihaz" asks for the phone's motion sensors; this site does
// not allow them yet, so it says why and offers the demo. The options change the shape, the source, the tolerance,
// the range, the readout and the colour.
import { SpiritLevel } from "march/components/device/spirit-level"

export const code = `<SpiritLevel source="device" />
<SpiritLevel variant="bar" roll={$roll} onLevel={(ok) => ok && save()} />`

type V = { variant: string; source: string; tolerance: number; range: number; readout: boolean; color: string }

export default function SpiritLevelDemo(props: { values: V }) {
  let $level = false
  return <div class="sc-col" sx={{ gap: 2 }} style={{ alignItems: "center" }}>
    <span class="sc-strip-label" aria-live="polite">{() => ($level ? "Düz: çerçeveyi asabilirsiniz" : "Eğik")}</span>
    {() => {
      const v = props.values
      return <SpiritLevel variant={v.variant === "bar" ? "bar" : "bubble"} source={v.source === "device" ? "device" : "demo"} tolerance={v.tolerance} range={v.range}
        readout={v.readout} color={v.color as "primary"} onLevel={(ok: boolean) => { $level = ok }} />
    }}
  </div>
}

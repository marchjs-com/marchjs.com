// Showcase stage for DeviceCompass: find the sunset spot. In "deneme" drag around the dial or use the arrow keys; with
// a target it says "Turn 40° right" until you are on course. "Cihaz" asks for the motion sensors; this site does not
// allow them yet, so it says why and offers the demo. The options change the source, the mode, the points, the target
// and the readout.
import { DeviceCompass } from "march/components/device/device-compass"

export const code = `<DeviceCompass source="device" bearing={250} />`

type V = { source: string; mode: string; points: number; bearing: boolean; readout: boolean }

export default function DeviceCompassDemo(props: { values: V }) {
  return <div class="sc-col" sx={{ gap: 2 }} style={{ alignItems: "center" }}>
    {() => {
      const v = props.values
      return <DeviceCompass source={v.source === "device" ? "device" : "demo"} mode={v.mode === "needle" ? "needle" : "rose"} points={v.points === 4 ? 4 : 8}
        bearing={v.bearing ? 250 : null} readout={v.readout} size={220} labels={{ onCourse: "Gün batımı tam karşınızda" }} />
    }}
  </div>
}

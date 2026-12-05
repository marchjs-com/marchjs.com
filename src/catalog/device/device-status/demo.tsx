// Showcase stage for DeviceStatus: the battery and the connection like a phone's status bar. "This device" reads the
// browser (Chrome tells both, Safari and Firefox neither: then it says unknown); the other choices feed it values so
// every state can be seen. The options change the battery, the connection, the parts shown and the detail view.
import { DeviceStatus } from "march/components/device/device-status"

export const code = `<DeviceStatus />
<DeviceStatus variant="detail" />`

type V = { variant: string; battery: string; network: string; show: string }

const BAT: Record<string, { level: number; charging: boolean } | null> = { low: { level: 0.12, charging: false }, charging: { level: 0.64, charging: true }, full: { level: 0.97, charging: false }, unknown: null }
const NET: Record<string, { type?: string; effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean }> = {
  wifi: { type: "wifi", downlink: 48, rtt: 30 }, "4g": { type: "cellular", effectiveType: "4g", downlink: 12, rtt: 70 },
  "3g": { type: "cellular", effectiveType: "3g", downlink: 1.4, rtt: 280, saveData: true }, offline: {},
}

export default function DeviceStatusDemo(props: { values: V }) {
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      const show = v.show === "network" ? ["network"] : v.show === "battery" ? ["battery"] : ["network", "battery"]
      return <DeviceStatus variant={v.variant === "detail" ? "detail" : "pill"} show={show as ("network" | "battery")[]}
        battery={v.battery === "device" ? undefined : BAT[v.battery]} network={v.network === "device" ? undefined : NET[v.network]}
        online={v.network === "offline" ? false : undefined} />
    }}
  </div>
}

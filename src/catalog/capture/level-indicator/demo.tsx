// Showcase stage for LevelIndicator: the horizon over the drawn viewfinder turns with the roll slider (or the device's
// motion sensors with "Cihaz"); within the tolerance it snaps level and glows. Every option reaches a prop.
import { LevelIndicator } from "march/components/capture/level-indicator"
import { Slider } from "march/components/forms/slider"
import { finder, FRAME } from "../stage.ts"

export const code = `<LevelIndicator roll={$roll} pitch={$pitch} tolerance={1.5} />
<LevelIndicator source="device" pitch />`

export interface LevelIndicatorValues { source: string; tolerance: number; pitch: boolean; color: string; motion: boolean }

export default function LevelIndicatorDemo(props: { values: LevelIndicatorValues }) {
  let $roll = 6
  let $pitch = -4
  const pic = finder("street")
  return <div class="sc-col" style={{ width: "100%" }}>
    <div style={FRAME}>
      {pic}
      {() => {
        const v = props.values
        return <LevelIndicator source={v.source === "device" ? "device" : undefined} roll={() => $roll} pitch={v.pitch ? (v.source === "device" ? true : () => $pitch) : null}
          tolerance={v.tolerance} color={(v.color || undefined) as never} motion={v.motion ? undefined : false} />
      }}
    </div>
    {() => (props.values.source === "device" ? null : <div class="sc-row" style={{ maxWidth: "45rem", width: "100%", marginInline: "auto" }} data-audit-try>
      <span>Yana eğim</span><Slider min={-30} max={30} step={0.5} value={$roll} onChange={(v: number | null) => { $roll = v ?? 0 }} aria-label="Yana eğim" />
      <span>Öne eğim</span><Slider min={-30} max={30} step={1} value={$pitch} onChange={(v: number | null) => { $pitch = v ?? 0 }} aria-label="Öne eğim" />
    </div>)}
  </div>
}

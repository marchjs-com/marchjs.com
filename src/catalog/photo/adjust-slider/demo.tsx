// Showcase stage for AdjustSlider: a light panel beside a little scene. The first slider takes every option and lights
// the scene; the others (temperature, saturation, vignette) show the painted tracks and a fill from the start.
import { AdjustSlider } from "march/components/photo/adjust-slider"
import type { AdjustGradient, AdjustPart } from "march/components/photo/adjust-slider"

export const code = `<AdjustSlider label="Pozlama" bind:value={$ev} min={-5} max={5} step={0.01} unit="EV" onCommit={render} />
<AdjustSlider label="Sıcaklık" bind:value={$temp} gradient="temperature" />
<AdjustSlider label="Vinyet" bind:value={$vig} min={0} max={100} unit="%" parts={["label", "value"]} />`

type V = { label: string; range: string; gradient: string; centered: boolean; parts: string; disabled: boolean; readonly: boolean; motion: boolean }

const RANGES: Record<string, { min: number; max: number; step: number; unit?: string; start: number }> = {
  ev: { min: -5, max: 5, step: 0.01, unit: "EV", start: 0.6 },
  percent: { min: -100, max: 100, step: 1, start: 25 },
  zero: { min: 0, max: 100, step: 1, unit: "%", start: 40 },
}
const PARTS: Record<string, boolean | AdjustPart[]> = { all: true, noReset: ["label", "value"], value: ["value"], none: false }

export default function AdjustSliderDemo(props: { values: V }) {
  let $temp = 20
  let $sat = 15
  let $vig = 30
  let $commits = 0
  return <div class="sc-col">
    {() => {
      const v = props.values
      const r = RANGES[v.range] ?? RANGES.ev!
      let $light = r.start
      // the scene's light: how far the first slider is from its start, as a share of its range
      const $share = ($light - (r.min < 0 ? 0 : r.min)) / (r.max - r.min)
      return <div sx={{ flex: ["row", "wrap"], gap: 4 }}>
        <div aria-hidden="true" style={{
          width: "13rem", height: "9rem", borderRadius: "14px", flex: "none",
          background: "linear-gradient(180deg, #2b4c7e 0%, #e98a5b 48%, #f7c873 62%, #3f6b45 63%, #1f3a26 100%)",
          filter: `brightness(${(1 + $share).toFixed(3)}) saturate(${(1 + $sat / 100).toFixed(3)}) sepia(${Math.max(0, $temp / 250).toFixed(3)}) hue-rotate(${Math.min(0, $temp / 4).toFixed(1)}deg)`,
          boxShadow: `inset 0 0 ${(2 + $vig * 0.6).toFixed(0)}px ${($vig * 0.3).toFixed(0)}px rgba(0,0,0,${($vig / 120).toFixed(2)})`,
        }} />
        <div sx={{ flex: "col", gap: 3 }} style={{ flex: "1 1 16rem", minWidth: "14rem" }}>
          <AdjustSlider label={v.label} bind:value={$light} min={r.min} max={r.max} step={r.step} unit={r.unit}
            gradient={(v.gradient || undefined) as AdjustGradient | undefined} centered={v.centered} parts={PARTS[v.parts]}
            disabled={v.disabled} readonly={v.readonly} motion={v.motion} onCommit={() => { $commits++ }} />
          <AdjustSlider label="Sıcaklık" bind:value={$temp} gradient="temperature" motion={v.motion} />
          <AdjustSlider label="Doygunluk" bind:value={$sat} gradient="saturation" motion={v.motion} />
          <AdjustSlider label="Vinyet" bind:value={$vig} min={0} max={100} unit="%" motion={v.motion} />
          <small>Tam çizim (onCommit): {$commits} kez · çift tıkla ya da Delete: sıfırla</small>
        </div>
      </div>
    }}
  </div>
}

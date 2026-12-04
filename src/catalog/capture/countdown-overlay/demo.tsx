// Showcase stage for CountdownOverlay: a self-timer over a live demo viewfinder. "Zamanlayıcıyla çek" counts down
// with countdown(), the flash goes off at 0 and the frame lands below; the button changes to "Durdur" while counting.
import { CountdownOverlay, countdown } from "march/components/capture/countdown-overlay"
import { Button } from "march/components/actions/button"
import { demoSource } from "march/capture/demo"
import { drawFrame } from "march/capture/core"

export const code = `let $n = null
const shoot = async () => { if (await countdown(3, { onTick: (n) => $n = n })) take(); $n = null }
<CountdownOverlay count={$n} label="Gülümse!" ring flash />`

type V = { from: number; animation: "pop" | "fade" | "flip" | "none"; label: string; ring: boolean; flash: boolean; interval: number; veil: boolean; motion: boolean }

export default function CountdownOverlayDemo(props: { values: V }) {
  const src = demoSource({ width: 960, height: 540, scene: "street" })
  for (const [k, v] of [["width", "100%"], ["height", "100%"], ["object-fit", "cover"], ["display", "block"]]) src.canvas.style.setProperty(k!, v!)
  let $n: number | null = null
  let $ctl: AbortController | null = null
  let $last: HTMLCanvasElement | null = null
  const run = async () => {
    if ($ctl) { $ctl.abort(); $ctl = null; $n = null; return }
    const ctl = new AbortController(); $ctl = ctl
    const done = await countdown(props.values.from, { onTick: (n) => { $n = n }, interval: props.values.interval, signal: ctl.signal })
    if (done) {
      const c = drawFrame(src.canvas, document.createElement("canvas"))
      for (const [k, v] of [["width", "100%"], ["height", "100%"], ["display", "block"]]) c.style.setProperty(k!, v!)
      $last = c
    }
    if ($ctl === ctl) $ctl = null
    setTimeout(() => { if (!$ctl) $n = null }, 400)
  }
  return <div class="sc-col">
    <div style={{ position: "relative", "aspect-ratio": "16 / 9", "border-radius": "20px", overflow: "hidden", background: "#111", "max-width": "720px", width: "100%", "margin-inline": "auto" }}>
      {src.canvas}
      <CountdownOverlay count={$n} label={props.values.label || false} animation={props.values.animation} ring={props.values.ring} flash={props.values.flash}
        interval={props.values.interval} veil={props.values.veil} motion={props.values.motion ? undefined : false} />
    </div>
    <div class="sc-row" style={{ "justify-content": "center", "align-items": "center", gap: "12px" }}>
      <Button variant={$ctl ? "secondary" : "primary"} on:click={run}>{() => ($ctl ? "Durdur" : "Zamanlayıcıyla çek")}</Button>
      <div style={{ width: "96px", "aspect-ratio": "16 / 9", "border-radius": "8px", overflow: "hidden", background: "var(--m-surface-2, #2222)" }} aria-label="Son kare">{() => $last}</div>
    </div>
  </div>
}

// Showcase stage for TrimMonitor: the cut between "Gün doğumu" (A) and "Dalgalar" (B) of a short documentary. Each
// side is drawn by renderSide (here the two covers with the frame's timecode; an editor draws the clip's frame with
// march/studio/render). Pick an edge with [ ] \ or a click, trim with the buttons or Ctrl / ⌘ + arrows: the times
// move and the trim is reported under the monitor. Every option reaches a prop.
import { TrimMonitor, type TrimMonitorSide } from "march/components/video/trim-monitor"
import { appUrl } from "march/base"
import { signal } from "march"

export const code = `<TrimMonitor renderSide={(side, t, canvas) => renderer.drawClip(side === "a" ? outgoing : incoming, t, canvas)}
  aTime={outgoing.out} bTime={incoming.in} fps={25} bind:side={$side} onTrim={({ side, frames }) => trim(side, frames)} />`

export interface TrimMonitorValues { side: string; buttons: string; steps: string; timecode: boolean; offsets: boolean; captions: boolean; modeChip: boolean; readonly: boolean; motion: boolean }

const STEPS: Record<string, number[]> = { "5": [-5, -1, 1, 5], "10": [-10, -1, 1, 10] }
const pics = new Map<string, HTMLImageElement>()
const pic = (file: string): HTMLImageElement => {
  let im = pics.get(file)
  if (!im) { im = new Image(); im.src = appUrl(file); pics.set(file, im) }
  return im
}

/** Draws a cover and the frame time on the side's canvas (waits for the picture the first time). */
async function draw(side: "a" | "b", t: number, canvas: HTMLCanvasElement) {
  const im = pic(side === "a" ? "media/dusk.jpg" : "media/hadi-waves.jpg")
  if (!im.complete) await new Promise((r) => { im.onload = r; im.onerror = r })
  const g = canvas.getContext?.("2d")
  if (!g) return
  const w = canvas.width || 320, h = canvas.height || 180
  g.drawImage(im, 0, 0, w, h)
  g.fillStyle = "rgba(0,0,0,.55)"; g.fillRect(0, h - 28, w, 28)
  g.fillStyle = "#fff"; g.font = "600 14px system-ui"; g.fillText(`${side === "a" ? "Gün doğumu" : "Dalgalar"} · ${t.toFixed(2)} sn`, 10, h - 9)
}

export default function TrimMonitorDemo(props: { values: TrimMonitorValues }) {
  const said = signal("")
  return <div class="sc-col" style={{ maxWidth: "46rem", width: "100%" }}>
    {() => {
      const v = props.values
      const a = signal(4), b = signal(1), off = signal(0)
      let $edge = v.side as TrimMonitorSide
      const onTrim = ({ side, frames }: { side: TrimMonitorSide; frames: number }) => {
        const d = frames / 25
        if (side !== "b") a.set(Math.max(0.04, a.peek() + d))
        if (side !== "a") b.set(Math.max(0, b.peek() + d))
        off.set(off.peek() + frames)
        said.set(`${side === "roll" ? "Roll" : `Ripple ${side.toUpperCase()}`}: ${frames > 0 ? "+" : ""}${frames} kare`)
      }
      return <TrimMonitor renderSide={draw} aTime={a()} bTime={b()} offset={off()} fps={25}
        bind:side={$edge} buttons={v.buttons === "all" ? true : v.buttons === "roll" ? ["roll"] : false} steps={STEPS[v.steps]}
        timecode={v.timecode} offsets={v.offsets} captions={v.captions} modeChip={v.modeChip} readonly={v.readonly} motion={v.motion} onTrim={onTrim} />
    }}
    <span class="sc-row">{() => said() || "Bir kenar seçin ve kırpın: [ A, ] B, \\ ikisi (roll)."}</span>
  </div>
}

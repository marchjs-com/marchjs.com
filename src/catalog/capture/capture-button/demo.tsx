// Showcase stage for CaptureButton: a live demo viewfinder (march/capture/demo, no camera needed) with the shutter at
// the bottom. Photos land as small frames in a strip; video and hold record with the ring filling over 10 seconds.
import { CaptureButton } from "march/components/capture/capture-button"
import { demoSource } from "march/capture/demo"
import { drawFrame } from "march/capture/core"
import { onFrame } from "march/motion"
import { onCleanup } from "march"

export const code = `<CaptureButton onCapture={shoot} />
<CaptureButton mode="video" progress={$elapsed / 10} onRecordStart={start} onRecordEnd={stop} />
<CaptureButton mode="hold" size="lg" onCapture={shoot} onRecordStart={start} onRecordEnd={stop} />`

type V = { mode: "photo" | "video" | "hold" | "burst"; size: "sm" | "md" | "lg"; progress: number; holdMs: number; burstInterval: number; color: string; label: string; disabled: boolean; motion: boolean }

export default function CaptureButtonDemo(props: { values: V }) {
  const src = demoSource({ width: 960, height: 540, scene: "studio" })
  src.canvas.style.setProperty("width", "100%")
  src.canvas.style.setProperty("height", "100%")
  src.canvas.style.setProperty("object-fit", "cover")
  src.canvas.style.setProperty("display", "block")
  let $shots: HTMLCanvasElement[] = []
  let $rec = false
  let $elapsed = 0
  let $flash = 0
  const stopClock = onFrame((_t: number, dt: number) => { if ($rec) $elapsed = Math.min(10, $elapsed + dt / 1000) })
  const shoot = () => {
    const c = drawFrame(src.canvas, document.createElement("canvas"), { zoom: 1.2 })
    c.style.setProperty("width", "100%"); c.style.setProperty("height", "100%"); c.style.setProperty("object-fit", "cover"); c.style.setProperty("display", "block")
    $shots = [c, ...$shots].slice(0, 6)
    $flash = $flash + 1
  }
  onCleanup(stopClock)
  return <div class="sc-col">
    <div style={{ position: "relative", "aspect-ratio": "16 / 9", "border-radius": "20px", overflow: "hidden", background: "#111", "max-width": "720px", width: "100%", "margin-inline": "auto" }}>
      {src.canvas}
      <div style={{ position: "absolute", inset: "auto 0 0 0", display: "grid", "place-items": "center", padding: "18px 0 22px", background: "linear-gradient(transparent, rgb(0 0 0 / .45))" }}>
        <CaptureButton mode={props.values.mode} size={props.values.size} label={props.values.label || undefined} color={(props.values.color || undefined) as never}
          holdMs={props.values.holdMs} burstInterval={props.values.burstInterval} disabled={props.values.disabled} motion={props.values.motion ? undefined : false}
          recording={$rec} progress={$rec ? $elapsed / 10 : props.values.progress ? props.values.progress / 100 : null}
          onCapture={shoot} onRecordStart={() => { $elapsed = 0; $rec = true }} onRecordEnd={() => { $rec = false }} />
      </div>
      <div style={{ position: "absolute", "inset-block-start": "12px", "inset-inline-start": "12px", display: "flex", gap: "6px", "align-items": "center", color: "#fff", "font-size": "13px", "font-weight": "600" }}>
        {() => ($rec ? `● ${$elapsed.toFixed(1)} s` : `${$shots.length} kare`)}
      </div>
    </div>
    <div style={{ display: "grid", "grid-template-columns": "repeat(6, 1fr)", gap: "6px", "max-width": "720px", width: "100%", "margin-inline": "auto", "min-height": "52px" }} aria-label="Çekilen kareler">
      {() => $shots.map((c) => <div style={{ "aspect-ratio": "16 / 9", "border-radius": "8px", overflow: "hidden", background: "#222" }}>{c}</div>)}
    </div>
  </div>
}

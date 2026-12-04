// Showcase stage for MediaInspector: a clip made on the spot (a canvas drawn on the motion engine, recorded for four
// seconds with MediaRecorder, then played in a loop) with the inspector beside it or over it. "Canlı akış" plays the
// canvas's own stream instead (a MediaStream: no file, so no codec, bitrate or ranges). The Debugger switch shows the
// same inspector as the Debugger's "Medya" section (panels={[mediaPanel(video)]}).
import { effect, onCleanup } from "march";
import { MediaInspector, mediaPanel, type MediaInspectorField } from "march/components/library/media-inspector";
import { Debugger } from "march/components/composite/debugger";
import { onFrame } from "march/motion";

export const code = `<div style={{ position: "relative" }}>
  <video ref={(v) => $video = v} src={clip.url} autoplay loop muted playsinline />
  <MediaInspector media={() => $video} variant="overlay" sampler={{ type: clip.type, bytes: clip.size }} />
</div>
<Debugger panels={[mediaPanel(() => $video)]} sections={["media", "output"]} />`

// ---- the clip: gradients, orbiting dots and a running clock, drawn on a canvas on the engine's clock
const W = 480, H = 270
let canvas: HTMLCanvasElement | null = null
let stopDraw: (() => void) | null = null
function draw(c: HTMLCanvasElement, t: number): void {
  const g = c.getContext("2d")
  if (!g) return
  const hue = (t / 40) % 360
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, `hsl(${hue} 80% 55%)`); bg.addColorStop(1, `hsl(${(hue + 140) % 360} 75% 35%)`)
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  for (let i = 0; i < 7; i++) {
    const a = t / 900 + (i * Math.PI * 2) / 7, r = 70 + 30 * Math.sin(t / 700 + i)
    g.beginPath(); g.fillStyle = `hsl(${(hue + i * 40) % 360} 95% 75% / .85)`
    g.arc(W / 2 + Math.cos(a) * r * 1.6, H / 2 + Math.sin(a) * r, 10 + 6 * Math.sin(t / 300 + i), 0, Math.PI * 2); g.fill()
  }
  g.fillStyle = "rgb(255 255 255 / .92)"; g.font = "700 28px system-ui, sans-serif"; g.textAlign = "center"
  g.fillText(`MARCH · ${(t / 1000).toFixed(1)} s`, W / 2, H - 24)
}
function ensureCanvas(): HTMLCanvasElement {
  if (!canvas) { canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H }
  if (!stopDraw) stopDraw = onFrame((t) => draw(canvas!, t), { essential: true })
  return canvas
}
type Clip = { url: string; type: string; bytes: number }
let clip: Promise<Clip | null> | null = null
function record(): Promise<Clip | null> {
  if (clip) return clip
  clip = new Promise((done) => {
    const c = ensureCanvas()
    if (typeof MediaRecorder === "undefined" || !c.captureStream) return done(null)
    const type = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"].find((x) => MediaRecorder.isTypeSupported(x)) ?? ""
    const rec = new MediaRecorder(c.captureStream(30), { ...(type ? { mimeType: type } : {}), videoBitsPerSecond: 1_200_000 })
    const parts: Blob[] = []
    rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
    rec.onstop = () => { const blob = new Blob(parts, { type: rec.mimeType || type }); done({ url: URL.createObjectURL(blob), type: blob.type, bytes: blob.size }) }
    rec.start(500)
    setTimeout(() => rec.stop(), 4000)
  })
  return clip
}
// a recorded WebM often has no duration until its end was seen once: seek there and back
function fixDuration(v: HTMLVideoElement): void {
  v.addEventListener("loadedmetadata", () => {
    if (v.duration !== Infinity) return
    v.addEventListener("durationchange", () => { v.currentTime = 0 }, { once: true })
    v.currentTime = 1e6
  })
}

const OWN = { title: "Kare kare", bitrate: "Akış hızı", buffer: "Önde", fps: "Kare/sn", estimate: "yaklaşık", na: "—" }
const COMPACT: MediaInspectorField[] = ["resolution", "bitrate", "fps", "buffer", "stalls"]
type V = { source: string; variant: string; inDebugger: boolean; fields: string; graphs: boolean; ranges: boolean; header: boolean; copy: boolean; motion: boolean; interval: number; ownLabels: boolean }

export default function MediaInspectorDemo(props: { values: V }) {
  const v = props.values
  let $video: HTMLVideoElement | null = null
  let $clip: Clip | null = null
  ensureCanvas()
  onCleanup(() => { stopDraw?.(); stopDraw = null })
  record().then((c) => { $clip = c })
  // the source: the recorded clip (a file: codec, bitrate, buffered ranges) or the canvas's live stream
  effect(() => {
    const el = $video, c = $clip, live = v.source === "live" || !c
    if (!el) return
    if (live) { if (!el.srcObject) { el.removeAttribute("src"); el.srcObject = ensureCanvas().captureStream(30) } }
    else if (el.getAttribute("src") !== c!.url) { el.srcObject = null; el.src = c!.url }
    el.play().catch(() => {})
  })
  const overlay = (): boolean => !v.inDebugger && v.variant === "overlay"
  const inspector = () => {
    const live = v.source === "live"
    const common = {
      fields: v.fields === "compact" ? COMPACT : undefined, labels: v.ownLabels ? OWN : undefined, interval: v.interval,
      graphs: v.graphs ? undefined : (false as const), ranges: v.ranges, header: v.header, copy: v.copy, motion: v.motion,
      sampler: { type: () => (live ? "" : $clip?.type), bytes: () => (live ? 0 : $clip?.bytes) },
    }
    return v.inDebugger
      ? <Debugger panels={[mediaPanel(() => $video, { ...common, title: "Medya" })]} sections={["media", "output"]} timeline={false} options={false} />
      : <MediaInspector media={() => $video} variant={overlay() ? "overlay" : "panel"} {...common} />
  }
  return <div class="sc-col">
    <div style={{ display: "grid", gap: "12px", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", alignItems: "start" }}>
      <div style={{ position: "relative", borderRadius: "12px", overflow: "hidden", background: "#000", aspectRatio: "16 / 9" }}>
        <video ref={(x: Element) => { fixDuration(x as HTMLVideoElement); $video = x as HTMLVideoElement }} autoplay loop muted playsinline
          style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
        {() => (overlay() ? inspector() : null)}
      </div>
      {() => (overlay() ? null : inspector())}
    </div>
  </div>
}

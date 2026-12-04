// Showcase stage for ShareOutputs: a vivid poster drawn on a canvas at runtime (a PNG Blob) as the source, or a
// 4-second canvas animation recorded with MediaRecorder (a WebM Blob) when the Options pick "video".
import { signal } from "march";
import { onFrame } from "march/motion";
import { ShareOutputs } from "march/components/library/share-outputs";
import type { FitMode } from "march/media-lib/share";

const W = 1600, H = 1000

/** One frame of the poster: a sunset gradient, rings, a big title; `t` (0–1) moves the sun and the rings. */
function paint(g: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const sky = g.createLinearGradient(0, 0, w, h)
  sky.addColorStop(0, "#2a0f5c"); sky.addColorStop(0.45, "#c0287a"); sky.addColorStop(1, "#ff9a3d")
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  // the sun (the focal point the demo starts on)
  const sx = w * (0.68 - 0.08 * Math.sin(t * Math.PI * 2)), sy = h * (0.38 + 0.04 * Math.cos(t * Math.PI * 2)), r = h * 0.17
  const sun = g.createRadialGradient(sx, sy, r * 0.2, sx, sy, r * 1.6)
  sun.addColorStop(0, "#fff6c2"); sun.addColorStop(0.45, "#ffd23f"); sun.addColorStop(1, "rgba(255,210,63,0)")
  g.fillStyle = sun
  g.beginPath(); g.arc(sx, sy, r * 1.6, 0, Math.PI * 2); g.fill()
  // rings
  g.lineWidth = h * 0.012
  for (let i = 0; i < 5; i++) {
    g.strokeStyle = `hsla(${(190 + i * 28 + t * 360) % 360}, 95%, 65%, ${0.75 - i * 0.12})`
    g.beginPath(); g.arc(w * 0.22, h * 0.7, h * (0.1 + i * 0.07 + 0.02 * Math.sin(t * Math.PI * 2 + i)), 0, Math.PI * 2); g.stroke()
  }
  // waves
  for (let k = 0; k < 3; k++) {
    g.fillStyle = ["rgba(20,8,60,.55)", "rgba(40,10,90,.65)", "rgba(12,4,40,.85)"][k]!
    g.beginPath(); g.moveTo(0, h)
    for (let x = 0; x <= w; x += 20) g.lineTo(x, h * (0.74 + k * 0.08) + Math.sin(x / (160 - k * 30) + t * Math.PI * 2 + k) * h * 0.025)
    g.lineTo(w, h); g.closePath(); g.fill()
  }
  // title
  g.fillStyle = "#fff"
  g.textAlign = "left"
  g.font = `800 ${Math.round(h * 0.13)}px system-ui, sans-serif`
  g.fillText("YAZ", w * 0.06, h * 0.22)
  g.font = `800 ${Math.round(h * 0.1)}px system-ui, sans-serif`
  g.fillText("FESTİVALİ", w * 0.06, h * 0.33)
  g.font = `600 ${Math.round(h * 0.035)}px system-ui, sans-serif`
  g.fillStyle = "rgba(255,255,255,.85)"
  g.fillText("12–14 Temmuz · Sahil", w * 0.06, h * 0.4)
}

function poster(): Promise<Blob | null> {
  const cv = globalThis.document.createElement("canvas")
  cv.width = W; cv.height = H
  paint(cv.getContext("2d")!, W, H, 0)
  return new Promise((res) => cv.toBlob(res, "image/png"))
}

/** 4 seconds of the poster in motion, drawn on the motion clock and recorded from the canvas. */
function clip(): Promise<Blob | null> {
  const MR = globalThis.MediaRecorder
  if (!MR) return Promise.resolve(null)
  const cv = globalThis.document.createElement("canvas")
  cv.width = 960; cv.height = 600
  const g = cv.getContext("2d")!
  paint(g, 960, 600, 0)
  const type = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"].find((x) => MR.isTypeSupported(x)) ?? ""
  const rec = new MR((cv as HTMLCanvasElement & { captureStream(fps: number): MediaStream }).captureStream(30), type ? { mimeType: type } : {})
  const parts: Blob[] = []
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data) }
  const t0 = performance.now()
  return new Promise((res) => {
    // essential: the recording keeps going while animations are paused or reduced
    const off = onFrame(() => {
      const t = (performance.now() - t0) / 4000
      paint(g, 960, 600, t % 1)
      if (t >= 1 && rec.state === "recording") { off(); rec.stop() }
    }, { essential: true })
    rec.onstop = () => res(new Blob(parts, { type: type.split(";")[0] || "video/webm" }))
    rec.start(250)
  })
}

const SETS: Record<string, string[] | undefined> = {
  all: undefined,
  social: ["story", "post-square", "post-portrait", "post-landscape", "pin", "short-video"],
  covers: ["cover-wide", "video-thumbnail", "profile-banner", "page-cover"],
}
const OWN = { create: "{0} dosyayı hazırla", results: "Paylaşmaya hazır", focusHint: "Güneşi sürükle: her kırpım onu tutar." }

export default function ShareOutputsDemo(props: { values: { source: string; mode: FitMode; safeArea: boolean; templates: string; background: string; motion: boolean; labels: boolean } }) {
  const img = signal<Blob | null>(null)
  const vid = signal<Blob | null>(null)
  const recording = signal(false)
  let $selected: readonly string[] = ["story", "post-square", "post-portrait", "cover-wide"]
  let $focus = { x: 0.66, y: 0.38 }
  void poster().then((b) => img.set(b))
  const video = (): Blob | null => {
    if (!vid() && !recording.peek()) { recording.set(true); void clip().then((b) => { vid.set(b); recording.set(false) }) }
    return vid()
  }
  return <div class="sc-ed-one">
    {() => {
      const src = props.values.source === "video" ? video() : img()
      if (props.values.source === "video" && !src) return <p class="m-muted">{recording() ? "4 saniyelik video kaydediliyor…" : "Bu tarayıcı video kaydedemiyor."}</p>
      return src ? <ShareOutputs source={src} templates={SETS[props.values.templates]} bind:selected={$selected} bind:focus={$focus}
        mode={props.values.mode} safeArea={props.values.safeArea} background={props.values.background} motion={props.values.motion}
        labels={props.values.labels ? OWN : undefined} shareText={{ title: "Yaz Festivali" }} /> : null
    }}
  </div>
}

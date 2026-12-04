// Showcase stage for UploadQueue: "Dosya ekle" puts a few runtime-drawn pictures and synthesized sounds into the upload
// manager, which really uploads them to an in-memory store (memoryAdapter: simulated speed, every 7th part fails once
// so retry shows). The queue follows the manager; every option applies to it.
import { UploadQueue } from "march/components/library/upload-queue"
import { Button } from "march/components/actions/button"
import { computed, effect, untrack } from "march"
import { uploads, configureUploads } from "march/managers/upload"
import { memoryAdapter } from "march/media-lib/storage"
import { upload as uploadIcon } from "march/icons"

export const code = `configureUploads({ adapter: presignedAdapter({ sign }), concurrency: 2 })
for (const file of chosen) uploads().upload(file)

<UploadQueue />
<UploadQueue variant="floating" placement="bottom-start" bind:collapsed={$folded} />
<UploadQueue tasks={$downloads} direction="down" title="İndirmeler" actions={["cancelAll"]} />`

type Values = { variant: string; placement: string; concurrency: number; summary: boolean; actions: string; thumbs: boolean; rowMotion: string; title: string; slow: boolean }

const MB = 1024 * 1024
const HUES = [[16, 42], [200, 260], [130, 180], [280, 330]]
// a picture drawn at runtime (circles on a gradient): its PNG bytes are the file, its data URL the thumbnail
function picture(i: number): { blob: Promise<Blob | null>; url: string } {
  const c = document.createElement("canvas"); c.width = 160; c.height = 120
  const g = c.getContext("2d")!
  const [a, b] = HUES[i % HUES.length]!
  const grad = g.createLinearGradient(0, 0, 160, 120); grad.addColorStop(0, `hsl(${a} 85% 60%)`); grad.addColorStop(1, `hsl(${b} 75% 45%)`)
  g.fillStyle = grad; g.fillRect(0, 0, 160, 120)
  for (let k = 0; k < 6; k++) { g.fillStyle = `hsl(${(a + k * 40) % 360} 90% 85% / .5)`; g.beginPath(); g.arc(20 + k * 26, 60 + Math.sin(k + i) * 30, 10 + k * 3, 0, 7); g.fill() }
  return { blob: new Promise((res) => c.toBlob(res, "image/png")), url: c.toDataURL("image/png") }
}
// a short synthesized tone as a WAV file (8-bit mono)
function tone(sec: number, hz: number): Blob {
  const rate = 8000, n = Math.round(rate * sec), b = new Uint8Array(44 + n), v = new DataView(b.buffer)
  const s = (at: number, x: string) => { for (let i = 0; i < x.length; i++) b[at + i] = x.charCodeAt(i) }
  s(0, "RIFF"); v.setUint32(4, 36 + n, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
  v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); s(36, "data"); v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) b[44 + i] = 128 + Math.round(90 * Math.sin((2 * Math.PI * hz * i) / rate) * Math.min(1, (n - i) / 800))
  return new Blob([b], { type: "audio/wav" })
}
// files are padded so the upload takes a few seconds in the simulated network
const pad = (blob: Blob, size: number, type: string) => new Blob([blob, new Uint8Array(Math.max(0, size - blob.size))], { type })

export default function UploadQueueDemo(props: { values: Values }) {
  let round = 0
  // the manager follows the demo's speed and parallel uploads (configureUploads starts it afresh)
  const net = computed(() => ({ slow: props.values.slow, concurrency: props.values.concurrency }))
  const setup = () => {
    const { slow, concurrency } = net()
    let parts = 0
    configureUploads({ concurrency, retries: 2, backoff: 600, partSize: 2 * MB,
      adapter: memoryAdapter({ speed: (slow ? 0.6 : 2.4) * MB, latency: 150, fail: (key) => key.includes("#") && ++parts % 7 === 0 }) })
  }
  const add = async () => {
    const r = round++
    const pics = [picture(r * 2), picture(r * 2 + 1)]
    const files = await Promise.all(pics.map((p) => p.blob))
    files.forEach((f, i) => { if (f) uploads().upload(pad(f, (3 + i * 4) * MB, "image/png"), { name: `çizim-${r * 2 + i + 1}.png`, thumb: pics[i]!.url }) })
    uploads().upload(pad(tone(1.2, 330 + r * 40), 5 * MB, "audio/wav"), { name: `ses-kaydı-${r + 1}.wav` })
  }
  // a new speed or parallel count: a fresh manager and a fresh batch of files
  effect(() => { net(); untrack(() => { setup(); void add() }) })
  return <div class="sc-col">
    <div class="sc-row"><Button size="sm" icon={uploadIcon} data-audit-try on:click={() => void add()}>Dosya ekle</Button></div>
    {() => {
      const v = props.values
      return <UploadQueue variant={v.variant as "list"} placement={v.placement as "bottom-end"} summary={v.summary} thumbs={v.thumbs}
        actions={v.actions === "all" ? true : v.actions === "none" ? false : ["pauseAll", "resumeAll"]}
        rowMotion={v.rowMotion === "none" ? false : v.rowMotion as "slide"} title={v.title || undefined} />
    }}
  </div>
}

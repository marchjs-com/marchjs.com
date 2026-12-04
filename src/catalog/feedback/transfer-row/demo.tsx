// Showcase stage for TransferRow: the first row shows the chosen state (its buttons change it); under it real uploads
// to an in-memory store (march/media-lib/storage memoryAdapter) run through the upload manager, with live progress,
// speed and time left. Every option applies to every row.
import { TransferRow, type TransferLike, type TransferState } from "march/components/feedback/transfer-row"
import { Button } from "march/components/actions/button"
import { computed, untrack } from "march"
import { uploads } from "march/managers/upload"
import { memoryAdapter } from "march/media-lib/storage"
import { upload as uploadIcon } from "march/icons"

export const code = `<TransferRow task={uploads().upload(file)} />
<TransferRow task={{ name: "ders.mp4", kind: "video", state: $state, progress: $p, loaded: $got, total: size, speed: $bps, eta: $left }}
  direction="down" onPause={pause} onResume={resume} onCancel={stop} />
<TransferRow task={task} variant="compact" badge={false} actions={["cancel"]} doneMotion="fade" />`

type Values = { state: string; direction: string; variant: string; badge: boolean; meta: boolean; thumb: string; actions: string; doneMotion: string }

const MB = 1024 * 1024
const store = memoryAdapter({ speed: 1.6 * MB, latency: 120 })
// a picture drawn at runtime: a sunset over the sea (no file, no copyright)
function sunset(): string {
  const c = document.createElement("canvas"); c.width = 96; c.height = 96
  const g = c.getContext("2d")
  if (!g) return ""
  const sky = g.createLinearGradient(0, 0, 0, 96); sky.addColorStop(0, "#ff7a59"); sky.addColorStop(0.55, "#ffc36b"); sky.addColorStop(0.56, "#2b6cb0"); sky.addColorStop(1, "#173a63")
  g.fillStyle = sky; g.fillRect(0, 0, 96, 96)
  g.fillStyle = "#fff4d6"; g.beginPath(); g.arc(48, 53, 16, Math.PI, 0); g.fill()
  return c.toDataURL("image/png")
}
const NAMES = [["kumsal-videosu.mp4", "video", 9 * MB], ["podcast-bolum-12.mp3", "audio", 4 * MB], ["gün-batımı.png", "image", 3 * MB]] as const
let n = 0

export default function TransferRowDemo(props: { values: Values }) {
  const thumbUrl = sunset()
  // the first row's state: the chosen one until its own buttons move it on (a new choice starts over)
  let $moved: { from: string; state: TransferState } | null = null
  const state = (): TransferState => { const c = props.values.state as TransferState; return $moved && $moved.from === c ? $moved.state : c }
  const go = (s: TransferState) => { $moved = { from: untrack(() => props.values.state), state: s } }
  let $live: TransferLike[] = []
  const start = () => {
    const [name, kind, size] = NAMES[n++ % NAMES.length]!
    const blob = new Blob([new Uint8Array(size)], { type: kind === "video" ? "video/mp4" : kind === "audio" ? "audio/mpeg" : "image/png" })
    const task = uploads().upload(blob, { to: store, name, key: `demo/${Date.now()}-${n}`, thumb: kind === "image" ? thumbUrl : undefined })
    $live = [...$live, task]
  }
  start()
  // rows are drawn again when the look changes, not when the first row's state does
  const look = computed(() => { const v = props.values; return [v.direction, v.variant, v.badge, v.meta, v.thumb, v.actions, v.doneMotion].join("|") })
  return <div class="sc-col">
    {() => {
      look()
      const v = untrack(() => ({ ...props.values }))
      const shared = {
        direction: v.direction as "up", variant: v.variant as "row", badge: v.badge, meta: v.meta,
        thumb: v.thumb === "off" ? false : undefined,
        actions: v.actions === "all" ? true : v.actions === "none" ? false : ["cancel" as const, "retry" as const],
        doneMotion: v.doneMotion === "none" ? false as const : v.doneMotion as "pop",
      }
      const fixed: TransferLike = {
        name: "tatil-albumu.png", kind: "image", thumb: thumbUrl, state, total: 8.4 * MB,
        progress: () => (state() === "done" ? 1 : 0.42), loaded: () => (state() === "done" ? 8.4 * MB : 3.5 * MB), speed: 1.9 * MB, eta: 2.6,
        error: "Bağlantı koptu", pause: () => go("paused"), resume: () => go("uploading"), cancel: () => go("canceled"), retry: () => go("uploading"),
      }
      return <>
        <TransferRow task={fixed} {...shared} onRemove={() => { $moved = null }} />
        {$live.map((t) => <TransferRow task={t} {...shared} onRemove={() => { $live = $live.filter((x) => x !== t) }} />)}
      </>
    }}
    <div class="sc-row"><Button size="sm" icon={uploadIcon} data-audit-try on:click={start}>Yeni yükleme başlat</Button></div>
  </div>
}

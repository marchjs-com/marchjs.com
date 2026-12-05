// Showcase stage for DataExportRequest: the "download my data" part of a privacy page, with a pretend server. Request
// → the archive is prepared (the bar fills) → ready to download for 7 days; "failed" and "expired" can be started from
// the options. The options pick the starting state, the earlier requests, the cancel hook, the usual time, the legal
// note and the motion; the strip says what the last hook did.
import { DataExportRequest, type ExportRequest } from "march/components/account/data-export-request"
import { signal } from "march"
import { later } from "../../demo-util.ts"

export const code = `<DataExportRequest categories={categories} request={() => $req} history={past}
  onRequest={(choice) => api.requestExport(choice)} onDownload={(r) => api.download(r.id)} />`

type V = { state: string; history: boolean; cancel: boolean; etaHours: number; legal: boolean; motion: string }

const DAY = 864e5
const CATEGORIES = [
  { id: "profile", label: "Profil ve hesap bilgileri", size: 48_000, required: true, hint: "Ad, e-posta, telefon, giriş geçmişi" },
  { id: "messages", label: "Mesajlar", size: 184_000_000, hint: "Sohbetler ve grup mesajları (2019'dan beri)" },
  { id: "photos", label: "Fotoğraf ve videolar", size: 2_600_000_000, hint: "Yüklediğin tüm medya, özgün boyutuyla" },
  { id: "orders", label: "Siparişler ve faturalar", size: 3_200_000 },
  { id: "activity", label: "Etkinlik ve tercihler", size: 920_000, hint: "Beğeniler, kaydedilenler, bildirim ayarları" },
]
const PAST: ExportRequest[] = [
  { id: "r2", status: "expired", requestedAt: Date.now() - 40 * DAY, format: "json", categories: ["profile", "messages"] },
  { id: "r1", status: "expired", requestedAt: Date.now() - 200 * DAY, format: "html", categories: CATEGORIES.map((c) => c.id) },
]
// the request the stage starts with
const start = (state: string): ExportRequest | null =>
  state === "preparing" ? { id: "r3", status: "preparing", progress: 0.35, requestedAt: Date.now() - 3600e3, format: "json" }
    : state === "ready" ? { id: "r3", status: "ready", size: 2_790_000_000, format: "json", requestedAt: Date.now() - DAY, expiresAt: Date.now() + 7 * DAY }
      : state === "expired" ? { id: "r3", status: "ready", requestedAt: Date.now() - 9 * DAY, expiresAt: Date.now() - 2 * DAY }
        : state === "failed" ? { id: "r3", status: "failed", requestedAt: Date.now() - DAY, error: "Arşiv 4 GB sınırını aştı; fotoğrafları ayrı iste." }
          : null

export default function DataExportRequestDemo(props: { values: V }) {
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Ne indirileceğini seç ve Verilerimi iste'ye bas"}</span>
    {() => {
      const v = props.values
      const req = signal<ExportRequest | null>(start(v.state))
      // the pretend server: preparing fills in steps, then the archive is ready for 7 days
      const prepare = (choice: { categories: string[]; format: string }) => {
        const base = { id: "r4", requestedAt: Date.now(), format: choice.format, categories: choice.categories }
        let p = 0
        const step = () => {
          p += 0.2
          if (p < 1) { req.set({ ...base, status: "preparing", progress: p }); later(step, 700) }
          else req.set({ ...base, status: "ready", size: 2_790_000_000, expiresAt: Date.now() + 7 * DAY })
        }
        later(step, 900)
        return new Promise<ExportRequest>((done) => later(() => done({ ...base, status: "requested" }), 500))
      }
      return <div style={{ maxWidth: "40rem" }}>
        <DataExportRequest categories={CATEGORIES} request={() => req()} history={v.history ? PAST : undefined}
          onRequest={(choice) => { $last = `İstendi: ${choice.categories.length} kategori, ${choice.format.toUpperCase()}`; const r = prepare(choice); void r.then((x) => req.set(x)); return r }}
          onDownload={() => new Promise<void>((done) => later(() => { $last = "İndirme başladı (örnek)"; done() }, 600))}
          onCancel={v.cancel ? () => { $last = "İstek iptal edildi"; req.set(null) } : undefined}
          etaHours={v.etaHours} motion={v.motion as "rise"}
          legal={v.legal ? <p>KVKK md. 11 ve GDPR md. 15–20 uyarınca verilerinin bir kopyasını ayda bir isteyebilirsin. Arşiv 7 gün sonra silinir.</p> : undefined} />
      </div>
    }}
  </div>
}

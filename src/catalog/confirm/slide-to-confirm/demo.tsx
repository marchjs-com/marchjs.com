// Showcase stage for SlideToConfirm: a checkout's last step with a pretend payment. Drag the thumb to the end (or
// focus it and press End, then Enter); let go early and it springs back. The options change the tone, the size, the
// threshold, whether the payment fails (the error, the thumb comes back), going back to the start after success and
// the motion; the strip says what the hooks received.
import { SlideToConfirm } from "march/components/confirm/slide-to-confirm"
import { later } from "../../demo-util.ts"

export const code = `<SlideToConfirm labels={{ label: "Ödemek için kaydır" }} onConfirm={() => api.pay(cart)} />`

type V = { tone: string; size: string; threshold: number; fail: boolean; resetAfter: boolean; motion: string }

const ROW = { display: "flex", justifyContent: "space-between", gap: "8px" }

export default function SlideToConfirmDemo(props: { values: V }) {
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Başparmağı sona kadar sürükle (ya da odaklanıp End, sonra Enter)"}</span>
    {() => {
      const v = props.values
      return <div sx={{ p: 4, gap: 3, radius: 3 }} style={{ display: "flex", flexDirection: "column", maxWidth: "26rem", border: "1px solid var(--m-border)", background: "var(--m-surface)" }}>
        <div style={ROW}><span>Kahve çekirdeği · 2 paket</span><span>₺480,00</span></div>
        <div style={ROW}><span sx={{ color: "muted" }}>Kargo</span><span sx={{ color: "muted" }}>Ücretsiz</span></div>
        <div style={{ ...ROW, fontWeight: "600" }}><span>Toplam</span><span>₺480,00</span></div>
        <SlideToConfirm tone={v.tone as "primary"} size={v.size as "md"} threshold={v.threshold / 100} motion={v.motion as "spring"}
          resetAfter={v.resetAfter ? 2500 : undefined}
          labels={{ label: "Ödemek için kaydır", done: "Ödendi", busy: "Ödeme alınıyor…", button: "₺480,00 öde" }}
          onCancel={(p: number) => { $last = `Erken bırakıldı: %${Math.round(p * 100)} ilerlemişti` }}
          onConfirm={() => new Promise<void>((ok, no) => later(() => {
            if (v.fail) { $last = "Kart reddedildi: hata gösterildi, başparmak geri geldi"; no(new Error("Kart reddedildi")) }
            else { $last = "Ödeme alındı: ₺480,00"; ok() }
          }, 1000))} />
      </div>
    }}
  </div>
}

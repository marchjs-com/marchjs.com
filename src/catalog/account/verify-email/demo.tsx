// Showcase stage for VerifyEmail: the right code is 246810 (paste it or type it); any other code shakes the boxes,
// clears them and says why. The options change the length, auto submit, the cooldown, the change-e-mail link and the
// motion; "Baştan" draws the card again after a success.
import { VerifyEmail } from "march/components/account/verify-email"
import { Button } from "march/ui"

export const code = `<VerifyEmail email={user.email} onVerify={(code) => auth.verify(code)} onResend={() => auth.resendCode()}
  onVerified={() => navigate("/")} />`

type V = { length: number; autoSubmit: boolean; cooldown: number; change: boolean; motion: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function VerifyEmailDemo(props: { values: V }) {
  let $last = ""
  let $round = 0
  return <div class="sc-col" sx={{ gap: 2 }}>
    <div sx={{ flex: "row", gap: 2 }}>
      <span class="sc-strip-label" aria-live="polite">{() => $last || "Doğru kod: 246810 (6 haneli; 4 hanede 2468)"}</span>
      <Button size="sm" variant="ghost" on:click={() => { $round = $round + 1; $last = "" }}>Baştan</Button>
    </div>
    {() => {
      const v = props.values
      $round
      const right = "246810".slice(0, v.length)
      return <div sx={{ p: 4 }} style={{ background: "var(--m-surface-2)", borderRadius: "12px" }}>
        <VerifyEmail email="ada@ornek.com" length={v.length} autoSubmit={v.autoSubmit} cooldown={v.cooldown} motion={v.motion as "subtle"}
          onVerify={async (c: string) => { await wait(700); if (c !== right) throw new Error("Kod yanlış ya da süresi dolmuş"); $last = `Doğrulandı: ${c}` }}
          onResend={async () => { await wait(600); $last = "onResend(): yeni kod gönderildi" }}
          onChangeEmail={v.change ? () => { $last = "onChangeEmail()" } : undefined}
          onVerified={() => { $last = "onVerified(): uygulamaya geçilir" }} />
      </div>
    }}
  </div>
}

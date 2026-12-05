// Showcase stage for MagicLinkWait: the envelope floats while the screen waits; with "Açıldı mı diye sor" on, a pretend check()
// says yes on its third call (every 2 s) and the card turns into the success state. The options change the mail app
// buttons, the polling, the cooldown and the motion; "Baştan" starts the wait again.
import { MagicLinkWait } from "march/components/account/magic-link-wait"
import { Button } from "march/ui"

export const code = `<MagicLinkWait email={email} onResend={() => auth.sendLink(email)} passwordHref="/giris"
  check={() => auth.linkOpened()} onConfirmed={() => navigate("/")} />`

type V = { apps: boolean; check: boolean; cooldown: number; motion: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const APPS = [
  { id: "web", label: "Web postası", icon: "lucide:globe", href: "https://mail.example.com" },
  { id: "app", label: "Posta uygulaması", icon: "lucide:mail" },
]

export default function MagicLinkWaitDemo(props: { values: V }) {
  let $last = ""
  let $round = 0
  return <div class="sc-col" sx={{ gap: 2 }}>
    <div sx={{ flex: "row", gap: 2 }}>
      <span class="sc-strip-label" aria-live="polite">{() => $last || "Bağlantının açılması bekleniyor"}</span>
      <Button size="sm" variant="ghost" on:click={() => { $round = $round + 1; $last = "" }}>Baştan</Button>
    </div>
    {() => {
      const v = props.values
      $round
      let calls = 0
      return <div sx={{ p: 4 }} style={{ background: "var(--m-surface-2)", borderRadius: "12px" }}>
        <MagicLinkWait email="ada@ornek.com" cooldown={v.cooldown} motion={v.motion as "subtle"}
          apps={v.apps ? APPS : []} onOpenApp={(id: string) => { $last = `onOpenApp("${id}")` }}
          onResend={async () => { await wait(600); $last = "onResend(): bağlantı yeniden gönderildi" }}
          onUsePassword={() => { $last = "onUsePassword()" }}
          check={v.check ? async () => { calls++; $last = `check() #${calls}`; return calls >= 3 } : undefined} checkEvery={2}
          onConfirmed={() => { $last = "onConfirmed(): uygulamaya geçilir" }} />
      </div>
    }}
  </div>
}

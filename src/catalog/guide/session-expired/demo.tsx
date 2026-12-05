// Showcase stage for SessionExpired: what a signed-out person sees. The reason picks the drawing and the words; the
// look switches between a full page, an overlay over a small app (press "Oturumu bitir") and a card. "Yeniden giriş
// yap" takes a moment (a promise: the button is busy) and then signs you back in, or fails when the option says so.
// Every option is read: reason, look, account line, kept work note, a failing sign-in, a second step and the motion.
import { SessionExpired } from "march/components/guide/session-expired"
import { Button } from "march/components/actions/button"
import { Card } from "march/components/data/card"

export const code = `<SessionExpired reason="expired" account="ayse@ornek.com" keepsWork onSignIn={() => auth.signIn()} />
<SessionExpired look="overlay" watch onSignIn={signIn} />`

type V = { reason: string; look: string; account: boolean; keepsWork: boolean; fails: boolean; other: boolean; motion: string }

export default function SessionExpiredDemo(props: { values: V }) {
  let $open = true
  let $note = ""
  const signIn = (fails: boolean) => () => new Promise<void>((done, fail) => setTimeout(() => {
    if (fails) { fail(new Error("denied")); return }
    $note = "Yeniden giriş yapıldı"
    $open = false
    done()
  }, 900))
  return <div class="sc-stage">
    <div class="sc-row sc-row-center">
      <Button size="sm" variant="secondary" icon="lucide:log-out" on:click={() => { $open = true; $note = "" }}>Oturumu bitir</Button>
      <span class="sc-strip-label" aria-live="polite">{() => $note || "Seçenekleri değiştirin; giriş düğmesi bir an meşgul kalır"}</span>
    </div>
    {() => {
      const v = props.values
      const view = <SessionExpired open={() => $open} reason={v.reason as "expired"} look={v.look as "page"}
        account={v.account ? "ayse@ornek.com" : undefined} keepsWork={v.keepsWork} onSignIn={signIn(v.fails)}
        motion={v.motion === "off" ? false : "subtle"} dialogMotion={v.motion === "off" ? "none" : undefined}>
        {v.other ? <Button variant="ghost" on:click={() => { $note = "Başka hesap seçildi"; $open = false }}>Başka hesap kullan</Button> : null}
      </SessionExpired>
      // the overlay sits over a small pretend app; the page and the card fill the stage
      return v.look === "overlay"
        ? <Card title="Bütçe tablosu"><p sx={{ color: "muted" }}>Kasım giderleri · 14 satır</p>{view}</Card>
        : <div style={{ maxHeight: "34rem", overflow: "auto" }}>{view}{() => ($open ? null : <p sx={{ p: 4, color: "muted" }}>Uygulama açık. "Oturumu bitir" ile yeniden görün.</p>)}</div>
    }}
  </div>
}

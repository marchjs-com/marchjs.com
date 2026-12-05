// Showcase stage for IdleWarning: a banking screen that signs you out when you leave it alone. The wait is short here
// (seconds, not minutes) and the clock is the stage's own (the `now` prop reads a signal, so it moves at once):
// "Beklemeyi atla" jumps over the whole wait, "10 sn ileri" runs the countdown ahead. Moving the mouse or typing before
// the warning starts the wait over; inside the warning only a choice counts. The strip says what happened last. Every
// option is read: wait, countdown, ring, its colour, the sign-out button, a failing "stay", the title and the motion.
import { IdleWarning } from "march/components/guide/idle-warning"
import { Button } from "march/components/actions/button"

export const code = `<IdleWarning timeout={15 * 60_000} countdown={60_000}
  onStay={() => api.refresh()} onSignOut={signOut} onTimeout={signOut} />`

type V = { timeout: number; countdown: number; ring: boolean; color: string; signOut: boolean; stayFails: boolean; title: string; motion: string }

const PHASE: Record<string, string> = { active: "izleniyor", warning: "uyarı açık", ended: "süre doldu", off: "kapalı" }

export default function IdleWarningDemo(props: { values: V }) {
  let $skip = 0
  let $phase = "active"
  let $log = "Fareyi oynatmadan bekleyin ya da beklemeyi atlayın"
  // the stage's clock: the real time plus what "İleri sar" added (a signal: the warning moves at once)
  const now = () => Date.now() + $skip
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
  return <div class="sc-stage">
    <div class="sc-row sc-row-center">
      <Button variant="primary" icon="lucide:fast-forward" on:click={() => { $skip = $skip + props.values.timeout * 1000 }}>Beklemeyi atla</Button>
      <Button variant="secondary" on:click={() => { $skip = $skip + 10_000 }}>10 sn ileri</Button>
      <span class="sc-strip-label" aria-live="polite">{() => `Durum: ${PHASE[$phase] ?? $phase} · ${$log}`}</span>
    </div>
    {() => {
      const v = props.values
      return <IdleWarning now={now} timeout={v.timeout * 1000} countdown={v.countdown * 1000} ring={v.ring} color={v.color as "warn"}
        onPhase={(p: string) => { $phase = p }}
        onStay={() => (v.stayFails ? wait(700).then(() => { throw new Error("offline") }) : wait(500).then(() => { $log = "Oturum yenilendi" }))}
        onSignOut={v.signOut ? () => wait(500).then(() => { $log = "Çıkış yapıldı" }) : undefined}
        onTimeout={() => { $log = "Süre doldu: çıkış yapıldı" }}
        labels={v.title ? { title: v.title } : undefined}
        motion={v.motion === "off" ? false : (v.motion as "scale")} />
    }}
  </div>
}

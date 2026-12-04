// Showcase stage for GestureHint: an event card with an animated finger showing the chosen gesture on it. Touching the
// card (or "Anladım", Escape, the end of the loops) closes the hint; "Yeniden göster" brings it back. playground.ts:
// gesture, caption, placement, repeat, hand, size, ripple, trail, motion, closeButton, remember, dismissOnInteract.
import { GestureHint, type GestureKind } from "march/components/touch/gesture-hint";
import { Button } from "march/components/actions/button";
import { Card } from "march/components/data/card";

export const code = `<GestureHint gesture="swipe-left" caption="Arşivlemek için sola kaydır" remember="inbox-swipe">
  <MailRow mail={first} />
</GestureHint>
<GestureHint target="#map" gesture="pinch-out" repeat={Infinity} hand="left" m:color="brand-orange" />
showGestureHint(row, { gesture: "double-tap" })   // a tour step, a first-run tip`

const REASONS: Record<string, string> = { interact: "karta dokunuldu", dismiss: "Anladım", never: "Bir daha gösterme", escape: "Escape", done: "döngüler bitti" }

type V = { gesture: string; caption: string; placement: string; repeat: number; hand: string; size: number; ripple: boolean; trail: boolean; motion: boolean; closeButton: boolean; remember: boolean; dismissOnInteract: boolean }

export default function GestureHintDemo(props: { values: V }) {
  let $open = true
  let $last = ""
  let $round = 0
  // a fresh key each round: "Bir daha gösterme" is remembered, the showcase still shows it after "Yeniden göster"
  const memory = new Map<string, unknown>()
  const store = { get: (k: string) => memory.get(k), set: (k: string, v: unknown) => { memory.set(k, v) } }
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row">
      <Button size="sm" data-audit-try on:click={() => { memory.clear(); $last = ""; $open = false; $round = $round + 1; queueMicrotask(() => { $open = true }) }}>Yeniden göster</Button>
      <span class="sc-strip-label" aria-live="polite">{() => ($last ? `Kapandı: ${REASONS[$last] ?? $last}` : "Karta dokunduğunuz an ipucu kapanır")}</span>
    </div>
    {() => {
      // every option is read when it is drawn: the hint is drawn again (and plays from the start) when one changes
      const v = props.values
      void $round
      return <div sx={{ p: 6 }}>
        <GestureHint bind:open={$open} gesture={v.gesture as GestureKind} caption={v.caption || undefined} placement={v.placement as "bottom"}
          repeat={v.repeat === 0 ? Infinity : v.repeat} hand={v.hand as "left"} size={v.size} ripple={v.ripple} trail={v.trail} motion={v.motion}
          closeButton={v.closeButton} remember={v.remember ? "showcase" : undefined} store={store} dismissOnInteract={v.dismissOnInteract}
          delay={200} onClose={(r) => { $last = r }}>
          <Card title="Moda sahili buluşması" subtitle="Cumartesi 10:00 · 24 kişi katılıyor">
            <p sx={{ text: "sm", color: "muted" }}>Sahil boyunca yürüyüş, ardından kahvaltı. Fotoğrafı yakınlaştırmak için iki parmakla açın, kartı arşivlemek için sola kaydırın.</p>
          </Card>
        </GestureHint>
      </div>
    }}
  </div>
}

// Showcase stage for WakeLockToggle: a recipe's cook mode. Turn it on and the screen stays on while the page is open
// (where the browser can: otherwise the switch says why). The options change the switch / button look and the hint.
import { WakeLockToggle } from "march/components/device/wake-lock-toggle"

export const code = `<WakeLockToggle bind:value={$awake} />`

type V = { variant: string; hint: boolean }

export default function WakeLockToggleDemo(props: { values: V }) {
  let $awake = false
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => ($awake ? "Pişirme kipi: ekran açık" : "Pişirme kipi kapalı")}</span>
    {() => {
      const v = props.values
      return <WakeLockToggle bind:value={$awake} variant={v.variant === "button" ? "button" : "switch"} hint={v.hint ? undefined : false}
        labels={{ label: "Pişirirken ekranı açık tut" }} />
    }}
  </div>
}

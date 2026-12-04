// Showcase stage for BufferingVeil: the veil over a still (active forced on with the switch below, as a stalled
// stream would). Every option reaches a prop; reduced motion shows a still ring.
import { BufferingVeil } from "march/components/video/buffering-veil"
import { Toggle } from "march/components/forms/toggle"

export const code = `<BufferingVeil player={player} />
<BufferingVeil active={() => $stalled} delay={0} variant="ring" label="Yayın bekleniyor" />`

export interface BufferingVeilValues { variant: string; dim: boolean; delay: number; label: string; motion: boolean }

export default function BufferingVeilDemo(props: { values: BufferingVeilValues }) {
  let $on = true
  return <div class="sc-col" style={{ maxWidth: "40rem", width: "100%" }}>
    <div style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: "1rem", overflow: "hidden", background: "center / cover url(/media/hadi-waves.jpg)" }}>
      {() => {
        const v = props.values
        return <BufferingVeil active={() => $on} variant={v.variant as "liquid"} dim={v.dim} delay={v.delay} label={v.label || undefined} motion={v.motion} />
      }}
    </div>
    <Toggle bind:value={$on} label="Arabellek bekleniyor" />
  </div>
}

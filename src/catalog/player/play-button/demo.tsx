// Showcase stage for PlayButton: one big button takes every option (variant, size, shape, color, motion, waiting, the
// label); the small row below plays along with the same state, in the other variants, so the morph shows four times.
import { PlayButton } from "march/components/player/play-button"
import type { ColorToken } from "march/theme"

export const code = `<PlayButton player={player} />
<PlayButton bind:playing={$on} variant="glass" size="xl" />
<PlayButton player={player} playIcon={<MyPlay />} pauseIcon={<MyPause />} motion="fade" />`

type V = { variant: string; size: string; shape: string; color: string; motion: string; waiting: boolean; labels: string }

export default function PlayButtonDemo(props: { values: V }) {
  let $on = false
  return <div class="sc-col">
    <div class="sc-row" sx={{ gap: 4 }}>
      {() => {
        const v = props.values
        return <PlayButton bind:playing={$on} waiting={v.waiting} variant={v.variant as "solid"} size={v.size as "md"} shape={v.shape as "round"}
          color={(v.color || undefined) as ColorToken | undefined} motion={v.motion === "none" ? false : (v.motion as "morph")} labels={{ play: v.labels }} />
      }}
      <div sx={{ flex: "col", gap: 1 }}>
        <strong>Üsküdar'a Gider İken</strong>
        <small>{() => ($on ? "Çalıyor…" : "Duraklatıldı")}</small>
      </div>
    </div>
    <div class="sc-row">
      {(["soft", "ghost", "solid"] as const).map((variant) => <PlayButton bind:playing={$on} variant={variant} size="sm" />)}
    </div>
  </div>
}

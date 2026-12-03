// Showcase stage for FollowChip: a log of 40 lines that follows a running clock (scrollFollower glides it on the motion
// engine). Scroll the list yourself: following stops and the chip appears, its arrow pointing to "now"; press it to
// glide back. "hep" keeps the chip on screen so every option can be seen at once.
import { FollowChip, scrollFollower } from "march/components/player/follow-chip"
import { onCleanup } from "march"
import { onFrame } from "march/motion"

export const code = `const follower = scrollFollower(list, { current: () => activeRow })
<FollowChip show={() => !follower.following()} direction={follower.away} onClick={follower.back} />
<FollowChip show={paused} label="Canlıya dön" tone="neutral" placement="top" icon={false} />`

const LINES = Array.from({ length: 40 }, (_, i) => `${String(i + 1).padStart(2, "0")} · ${["Sunucu başladı", "Bağlantı açıldı", "Paket alındı", "Önbellek yenilendi", "Kullanıcı girdi"][i % 5]}`)
type V = { show: string; label: string; icon: boolean; tone: string; placement: string; motion: boolean }

export default function FollowChipDemo(props: { values: V }) {
  let $active = 0
  let acc = 0
  onCleanup(onFrame((_t: number, dt: number) => { acc += dt; if (acc > 900) { acc = 0; $active = ($active + 1) % LINES.length } }))
  const rows: HTMLElement[] = []
  const list = (<div data-audit-try style={{ height: "16rem", overflow: "auto", border: "1px solid var(--m-border)", borderRadius: "12px", padding: ".5rem" }}>
    {LINES.map((l, i) => <div ref={(el: HTMLElement) => { rows[i] = el }} class:m-muted={() => $active !== i} style={() => ({ padding: ".35rem .5rem", borderRadius: "8px", fontWeight: $active === i ? "650" : "400" })}>{l}</div>)}
  </div>) as HTMLElement
  const follower = scrollFollower(list, { current: () => rows[$active] })
  const watch = () => { follower.follow(rows[$active]); return null }
  return <div class="sc-col" style={{ width: "100%", maxWidth: "28rem" }}>
    <div style={{ position: "relative" }}>
      {list}
      {watch}
      {() => {
        const v = props.values
        return <FollowChip show={() => v.show === "always" || !follower.following()} direction={follower.away} onClick={follower.back}
          label={v.label} icon={v.icon ? undefined : false} tone={v.tone as "primary"} placement={v.placement as "bottom"} motion={v.motion} />
      }}
    </div>
  </div>
}

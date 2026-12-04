// Showcase stage for PresenceStack: the people in a shared document with the Playground options. People join, leave,
// go idle and type on their own every two seconds (while "Canlı" is on), so every animation is seen.
import { PresenceStack, type PresencePeer } from "march/components/social/presence-stack";
import { onCleanup } from "march";

export const code = `<PresenceStack peers={$peers} max={4} following={$follow} onFollow={(p) => $follow = p?.id ?? null} />`

type Values = { max: number; size: string; layout: string; ring: boolean; dot: boolean; typing: boolean; follow: boolean; live: boolean; motion: boolean }

const ALL: PresencePeer[] = [
  { id: "u1", name: "Ayşe Kaya", state: "online", activity: "editing" },
  { id: "u2", name: "Mert", state: "online", activity: "viewing" },
  { id: "u3", name: "Ece", state: "idle" },
  { id: "u4", name: "Can", state: "online", typing: true },
  { id: "u5", name: "Deniz", state: "away" },
  { id: "u6", name: "Zeynep", state: "online", activity: "viewing" },
  { id: "u7", name: "Kaan", state: "offline" },
  { id: "u8", name: "Selin", state: "online" },
]
const STATES = ["online", "idle", "away"] as const

export default function PresenceStackDemo(props: { values: Values }) {
  let $peers = ALL.slice(0, 6)
  let $follow: string | null = null
  // a small presence channel: someone joins or leaves, changes state or starts / stops typing
  const timer = setInterval(() => {
    if (!props.values.live) return
    const r = Math.random()
    if (r < 0.25 && $peers.length < ALL.length) $peers = [...$peers, ALL.find((p) => !$peers.some((x) => x.id === p.id))!]
    else if (r < 0.45 && $peers.length > 3) $peers = $peers.slice(0, -1)
    else { const i = Math.floor(Math.random() * $peers.length); $peers = $peers.map((p, j) => (j !== i ? p : r < 0.7 ? { ...p, typing: !p.typing } : { ...p, state: STATES[Math.floor(Math.random() * 3)]! })) }
  }, 2000)
  onCleanup(() => clearInterval(timer))
  return <div class="sc-col" style={{ gap: "0.75rem", alignItems: "center", width: "100%" }} data-audit-try>
    {() => {
      const v = props.values
      return <PresenceStack peers={() => $peers} max={v.max} size={v.size as "md"} layout={v.layout as "stack"} ring={v.ring} dot={v.dot} typing={v.typing}
        following={() => $follow} onFollow={v.follow ? (p) => { $follow = p?.id ?? null } : undefined} motion={v.motion} />
    }}
    <span class="sc-strip-label">{() => ($follow ? `${$peers.find((p) => p.id === $follow)?.name ?? ""} takip ediliyor` : props.values.follow ? "Bir avatara basın: takip edin" : "")}</span>
  </div>
}

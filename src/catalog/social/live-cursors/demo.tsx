// Showcase stage for LiveCursors: a small board where three teammates move (positions five times a second, like a
// network), one selects a card, one writes with a caret and chats. Move your own mouse: an "echo" cursor follows it
// 300 ms later, and a click on the board ripples on it.
import { LiveCursors, type RemoteCursor } from "march/components/social/live-cursors";
import { onCleanup } from "march";
import { Card } from "march/ui";

export const code = `<div class="board">
  <LiveCursors cursors={$cursors} onLocalMove={(p) => channel.send({ cursor: p })} />
</div>`

type Values = { shape: string; tags: boolean; selections: boolean; chat: boolean; ripples: boolean; smooth: boolean; idle: number; motion: boolean }

const MATES = [{ id: "ayse", name: "Ayşe", sp: 0.6 }, { id: "mert", name: "Mert", sp: 0.9 }, { id: "ece", name: "Ece", sp: 0.45 }]

export default function LiveCursorsDemo(props: { values: Values }) {
  let $cursors: RemoteCursor[] = []
  let $echo: RemoteCursor | null = null
  let clicks = 0, t = 0, chatOn = true
  const timer = setInterval(() => {
    t += 0.2
    if (Math.round(t * 5) % 25 === 0) chatOn = !chatOn
    $cursors = MATES.map((m, i) => ({
      id: m.id, name: m.name,
      x: 0.5 + 0.36 * Math.sin(t * m.sp + i * 2.1), y: 0.5 + 0.32 * Math.sin(t * m.sp * 1.7 + i),
      shape: i === 2 ? "caret" as const : undefined, height: 18,
      selection: i === 0 ? [{ x: 0.06, y: 0.14, width: 0.3, height: 0.34 }] : null,
      chat: i === 1 && chatOn ? "Bu kartı taşıyalım mı?" : null,
      clicks: i === 0 ? Math.floor(t / 3) : 0,
    }))
  }, 200)
  onCleanup(() => clearInterval(timer))
  const all = (): RemoteCursor[] => ($echo ? [...$cursors, $echo] : $cursors)
  return <div style={{ position: "relative", width: "100%", minHeight: "16rem", borderRadius: "12px", overflow: "hidden", background: "var(--m-bg-subtle)" }} data-audit-try>
    <div class="sc-row" style={{ padding: "1rem", gap: "0.75rem", flexWrap: "wrap" }}>
      <Card>Hedefler</Card>
      <Card>Bütçe</Card>
      <Card>Takvim</Card>
    </div>
    {() => {
      const v = props.values
      return <LiveCursors cursors={all} shape={v.shape as "pointer"} tags={v.tags} selections={v.selections} chat={v.chat} ripples={v.ripples}
        smooth={v.smooth} idleAfter={v.idle} motion={v.motion}
        onLocalMove={(p) => setTimeout(() => { $echo = p ? { id: "echo", name: "Sen (yankı)", x: p.x, y: p.y, clicks } : null }, 300)}
        onLocalClick={() => { clicks++; if ($echo) $echo = { ...$echo, clicks } }} />
    }}
  </div>
}

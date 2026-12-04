// Showcase stage for Comment: one comment with the Playground options; "Tepki gelsin" adds someone else's reaction so
// the rolling count and the popping chip are seen, "Vurgula" plays the highlight.
import { Comment } from "march/components/social/comment";
import { Button } from "march/ui";

export const code = `<Comment author={{ name: "Ayşe", verified: true }} time={at} body="Harika fikir @Mert"
  reactions={$reactions} onReact={(emoji, on) => toggle(emoji, on)} onReply={reply} />`

type Values = { body: string; verified: boolean; role: boolean; edited: boolean; state: string; size: string; avatar: boolean; reply: boolean; menu: boolean; motion: boolean }

type Reaction = { emoji: string; count: number; mine?: boolean }

export default function CommentDemo(props: { values: Values }) {
  let $reactions: Reaction[] = [{ emoji: "❤️", count: 3 }, { emoji: "🔥", count: 1, mine: true }]
  let $flash = false
  let $log = ""
  const toggle = (emoji: string, on: boolean): void => {
    const has = $reactions.some((r) => r.emoji === emoji)
    $reactions = (has ? $reactions.map((r) => (r.emoji === emoji ? { ...r, count: r.count + (on ? 1 : -1), mine: on } : r)) : [...$reactions, { emoji, count: 1, mine: true }]).filter((r) => r.count > 0)
  }
  const others = ["👏", "😂", "❤️", "🎉"]
  const arrive = (): void => { const e = others[Math.floor(Math.random() * others.length)]!; const has = $reactions.find((r) => r.emoji === e); $reactions = has ? $reactions.map((r) => (r.emoji === e ? { ...r, count: r.count + 1 } : r)) : [...$reactions, { emoji: e, count: 1 }] }
  return <div class="sc-col" style={{ gap: "0.75rem", maxWidth: "34rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <Comment author={{ id: "ayse", name: "Ayşe Kaya", verified: v.verified, role: v.role ? "Yazar" : undefined }} time={new Date(Date.now() - 7 * 60_000)}
        body={v.body} edited={v.edited} mentions={["Mert", "Ece"]} reactions={() => $reactions} onReact={toggle}
        onReply={v.reply ? () => { $log = "Yanıtla'ya basıldı" } : undefined} menu={v.menu ? [{ label: "Sabitle", onSelect: () => $log = "Sabitlendi" }, { label: "Bildir", onSelect: () => $log = "Bildirildi" }] : undefined}
        pending={v.state === "pending"} failed={v.state === "failed"} onRetry={() => $log = "Yeniden deneniyor"}
        size={v.size as "md"} avatar={v.avatar} highlight={() => $flash} motion={v.motion} />
    }}
    <div class="sc-row" style={{ gap: "0.5rem" }}>
      <Button size="sm" variant="secondary" data-audit-try on:click={arrive}>Tepki gelsin</Button>
      <Button size="sm" variant="ghost" data-audit-try on:click={() => { $flash = false; queueMicrotask(() => $flash = true) }}>Vurgula</Button>
      <span class="sc-strip-label">{() => $log}</span>
    </div>
  </div>
}

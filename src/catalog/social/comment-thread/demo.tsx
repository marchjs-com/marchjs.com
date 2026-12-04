// Showcase stage for CommentThread: a review thread with the Playground options. Writing a comment sends it
// optimistically; a teammate answers a moment later, so the slide-in and the flash of a new comment are seen.
import { CommentThread, type ThreadComment } from "march/components/social/comment-thread";
import { onCleanup } from "march";

export const code = `<CommentThread bind:comments={$comments} me={me} mentions={team}
  onSend={(text, parentId) => api.post({ text, parentId })} />`

type Values = { sort: string; sorts: boolean; maxDepth: number; collapseAfter: number; composer: string; fail: boolean; motion: boolean }

const ago = (m: number): Date => new Date(Date.now() - m * 60_000)
const me = { id: "me", name: "Deniz" }
const team = [{ id: "ece", name: "Ece" }, { id: "mert", name: "Mert" }, { id: "can", name: "Can" }]
const START: ThreadComment[] = [
  { id: "c1", author: { id: "ece", name: "Ece", role: "Ürün" }, time: ago(240), body: "Yeni ana sayfa taslağı hazır, @Mert görsellere bakar mısın?", pinned: true, reactions: [{ emoji: "👍", count: 4 }] },
  { id: "c2", parentId: "c1", author: { id: "mert", name: "Mert" }, time: ago(200), body: "Kahraman görseli harika, yalnız mobilde biraz büyük." },
  { id: "c3", parentId: "c2", author: { id: "ece", name: "Ece" }, time: ago(180), body: "Haklısın, %80'e çekiyorum." },
  { id: "c4", parentId: "c1", author: { id: "can", name: "Can" }, time: ago(150), body: "Buton metni 'Hemen başla' olsun mu?", reactions: [{ emoji: "🔥", count: 2 }] },
  { id: "c5", parentId: "c1", author: { id: "mert", name: "Mert" }, time: ago(120), body: "Bence olsun." },
  { id: "c6", author: { id: "can", name: "Can" }, time: ago(60), body: "Koyu temada kart gölgeleri kayboluyor.", resolved: true },
  { id: "c7", author: { id: "mert", name: "Mert" }, time: ago(20), body: "Yarın 10:00'da kısa bir gözden geçirme yapalım mı?", reactions: [{ emoji: "✅", count: 3 }] },
]

export default function CommentThreadDemo(props: { values: Values }) {
  let $comments = START
  let sent = 0
  const timers: ReturnType<typeof setTimeout>[] = []
  onCleanup(() => timers.forEach(clearTimeout))
  // the "server": accepts after 600 ms (or fails every second send with the failure option); Ece answers 2 s later
  const send = (text: string, parentId: string | null): Promise<ThreadComment> => new Promise((ok, fail) => {
    sent++
    timers.push(setTimeout(() => {
      if (props.values.fail && sent % 2 === 0) { fail(new Error("offline")); return }
      const saved = { id: "s" + Date.now(), parentId, author: me, time: new Date(), body: text }
      ok(saved)
      timers.push(setTimeout(() => { $comments = [...$comments, { id: "e" + Date.now(), parentId: saved.id, author: team[0]!, time: new Date(), body: "Not aldım, teşekkürler! 🙌" }] }, 2000))
    }, 600))
  })
  return <div style={{ maxWidth: "40rem", width: "100%" }} data-audit-try>
    {() => {
      const v = props.values
      return <CommentThread bind:comments={$comments} me={me} mentions={team} onSend={send} onReact={() => {}} onPin={() => {}} onResolve={() => {}} onDelete={() => {}}
        sort={v.sort as "oldest"} sorts={v.sorts ? undefined : false} maxDepth={v.maxDepth} collapseAfter={v.collapseAfter}
        composer={v.composer === "none" ? false : v.composer as "bottom"} motion={v.motion} />
    }}
  </div>
}

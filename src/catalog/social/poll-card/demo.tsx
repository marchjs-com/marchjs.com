// Showcase stage for PollCard: a weekend poll with the Playground options. Others keep voting (one vote every 1.5 s
// while "Canlı oylar" is on), so the bars glide; "Oyumu sıfırla" takes your vote back to vote again.
import { PollCard, type PollOption } from "march/components/social/poll-card";
import { Button } from "march/ui";
import { onCleanup } from "march";
import type { ColorToken } from "march/theme";

export const code = `<PollCard question="Hafta sonu nereye gidelim?" options={$options} bind:voted={$mine}
  onVote={(ids) => api.vote(ids)} />`

type Values = { question: string; multiple: boolean; results: string; quiz: boolean; closed: boolean; live: boolean; color: string; motion: boolean }

const START: PollOption[] = [
  { id: "sea", label: "Deniz kenarı", emoji: "🌊", votes: 14, voters: [{ name: "Ayşe" }, { name: "Can" }] },
  { id: "forest", label: "Orman yürüyüşü", emoji: "🌲", votes: 9, voters: [{ name: "Mert" }] },
  { id: "city", label: "Şehirde müze turu", emoji: "🏛️", votes: 5 },
]

export default function PollCardDemo(props: { values: Values }) {
  let $options = START
  let $mine: readonly string[] = []
  const timer = setInterval(() => {
    if (!props.values.live || props.values.closed) return
    const i = Math.floor(Math.random() * $options.length)
    $options = $options.map((o, j) => (j === i ? { ...o, votes: o.votes + 1 } : o))
  }, 1500)
  onCleanup(() => clearInterval(timer))
  // the "server" counts your vote too: the next options include it (PollCard drops its optimistic layer then)
  let last: readonly string[] = []
  const vote = (ids: readonly string[]): void => {
    $options = $options.map((o) => ({ ...o, votes: o.votes + (ids.includes(o.id) ? 1 : 0) - (last.includes(o.id) ? 1 : 0) }))
    last = ids
  }
  return <div class="sc-col" style={{ gap: "0.75rem", alignItems: "center", width: "100%" }}>
    {() => {
      const v = props.values
      return <PollCard question={v.question} options={() => $options} bind:voted={$mine} onVote={vote} multiple={v.multiple} results={v.results as "after-vote"}
        correct={v.quiz ? "forest" : undefined} closed={v.closed} color={v.color === "primary" ? undefined : v.color as ColorToken} motion={v.motion}
        endsAt={new Date(Date.now() + 2 * 86_400_000)} author={{ name: "Ayşe" }} />
    }}
    <Button size="sm" variant="ghost" data-audit-try on:click={() => { vote([]); $mine = [] }}>Oyumu sıfırla</Button>
  </div>
}

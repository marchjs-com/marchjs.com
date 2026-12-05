// Showcase stage for EmojiBurst: press the buttons: a like bursts hearts, a finished lesson bursts stars. The options
// change the set, how many pieces, the fan's angle and how far they fly.
import { EmojiBurst } from "march/components/animation/emoji-burst"
import { Button } from "march/ui"

export const code = `<EmojiBurst emoji={["❤️", "💖"]}><LikeButton /></EmojiBurst>`

type V = { set: string; count: number; spread: number; distance: number }

const SETS: Record<string, string[]> = { party: ["🎉", "✨", "🎈", "🥳"], love: ["❤️", "💖", "💕"], stars: ["⭐", "🌟", "🏆"] }

export default function EmojiBurstDemo(props: { values: V }) {
  let $likes = 41
  return <div class="sc-col" sx={{ gap: 3 }} style={{ alignItems: "center", paddingBlockStart: "5rem" }}>
    {() => {
      const v = props.values
      return <div sx={{ flex: "row", gap: 3 }}>
        <EmojiBurst emoji={SETS[v.set] ?? SETS.party} count={v.count} spread={v.spread} distance={v.distance}>
          <Button variant="primary" icon="lucide:heart" on:click={() => { $likes++ }}>{() => `Beğen · ${$likes}`}</Button>
        </EmojiBurst>
        <EmojiBurst emoji={["⭐", "🏆"]} count={v.count} spread={360} distance={v.distance}>
          <Button variant="secondary" icon="lucide:graduation-cap">Dersi bitir</Button>
        </EmojiBurst>
      </div>
    }}
  </div>
}

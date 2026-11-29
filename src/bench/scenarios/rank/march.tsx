// Live leaderboard, March: every player's score and "scored this frame" flag are signals (what the rows show); the
// order is a signal holding the player indexes, re-sorted from the last order (nearly sorted already) on plain numbers
// each step. A keyed <For> moves only the rows whose place changed, and a row's score text and class are written only
// for the players that scored (or stopped being highlighted).
import { render, signal, batch, For } from "march"
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

export function mount(host: HTMLElement, data: Player[]): ScenarioApp {
  const pts = data.map((p) => p.score), score = pts.map((v) => signal(v)), up = data.map(() => signal(false))
  const cmp = byScore((i) => pts[i]!)
  let $order = data.map((p) => p.i).sort(cmp)
  let lit: number[] = []
  const dispose = render(() => <table class="bt lb"><tbody>
    <For each={$order}>{(i) => { const p = data[i()]!; return <tr class={up[p.i]!() ? UP : ""}><td>{p.name}</td><td>{p.team}</td><td>{score[p.i]!()}</td></tr> }}</For>
  </tbody></table>, host)
  return {
    step: (s) => batch(() => {
      for (const i of lit) up[i]!.set(false)
      lit = (s as Scored).map(([i, n]) => { score[i]!.set((pts[i]! += n)); up[i]!.set(true); return i })
      $order = $order.slice().sort(cmp)
    }),
    destroy: dispose,
  }
}

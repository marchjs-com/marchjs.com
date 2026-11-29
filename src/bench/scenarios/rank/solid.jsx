// Live leaderboard, SolidJS: every player's score and "scored this frame" flag are signals (what the rows show); the
// order is a signal holding the player indexes, re-sorted from the last order (nearly sorted already) on plain numbers. <For> reuses rows by index and moves them; a row's score
// and class update only for the players that changed. Compiled with babel-preset-solid (tools/gen-bench.mjs →
// solid.gen.js).
import { createSignal, batch } from "solid-js"
import { render, For } from "solid-js/web"
import { UP, byScore } from "./def.ts"

export function mount(host, data) {
  let step
  const dispose = render(() => {
    const pts = data.map((p) => p.score), score = pts.map((v) => createSignal(v)), up = data.map(() => createSignal(false))
    const cmp = byScore((i) => pts[i])
    const [order, setOrder] = createSignal(data.map((p) => p.i).sort(cmp))
    let lit = []
    step = (s) => batch(() => {
      for (const i of lit) up[i][1](false)
      lit = s.map(([i, n]) => { score[i][1]((pts[i] += n)); up[i][1](true); return i })
      setOrder(order().slice().sort(cmp))
    })
    return (
      <table class="bt lb"><tbody>
        <For each={order()}>{(i) => { const p = data[i]; return <tr class={up[i][0]() ? UP : ""}><td>{p.name}</td><td>{p.team}</td><td>{score[i][0]()}</td></tr> }}</For>
      </tbody></table>
    )
  }, host)
  return { step: (s) => step(s), destroy: dispose }
}

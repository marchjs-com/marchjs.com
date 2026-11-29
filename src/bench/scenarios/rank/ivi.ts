// Live leaderboard, ivi: the scores, the highlighted players and the order are app state; a step adds the points,
// sorts the indexes from the last order on plain numbers and updates the app again (synchronously in update()). A
// keyed List() reuses rows by player and moves the ones whose place changed; each row component skips its update
// unless its score or highlight changed, so a step patches the scorers' rows and the previous frame's highlights.
// Templates compiled with ivi's template compiler (tools/gen-bench.mjs → ivi.gen.js).
import { createRoot, update, component, List, html } from "ivi"
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

interface RowP { p: Player; score: number; up: boolean }
const RowView = component<RowP>(() => ({ p, score, up }) => html`<tr class=${up ? UP : ""}><td>${p.name}</td><td>${p.team}</td><td>${score}</td></tr>`,
  (a, b) => a.score === b.score && a.up === b.up)

export function mount(host: HTMLElement, data: Player[]): ScenarioApp {
  const score = data.map((p) => p.score), up = data.map(() => false)
  const cmp = byScore((i) => score[i]!)
  let order = data.map((p) => p.i).sort(cmp), lit: number[] = []
  const key = (i: number) => i
  const root = createRoot(host)
  const draw = () => update(root, html`<table class="bt lb"><tbody>${List(order, key, (i) => RowView({ p: data[i]!, score: score[i]!, up: up[i]! }))}</tbody></table>`)
  draw()
  return {
    step: (s) => {
      for (const i of lit) up[i] = false
      lit = (s as Scored).map(([i, n]) => { score[i]! += n; up[i] = true; return i })
      order = order.slice().sort(cmp)
      draw()
    },
    destroy: () => update(root, null),
  }
}

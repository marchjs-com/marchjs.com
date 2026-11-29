// Live leaderboard, Preact 10, the same pattern as React: one useReducer state (scores, highlighted players, the
// sorted order), memo rows keyed by player with `score` and `up` props. A step renders the list component again
// (1.000 row vnodes made and compared) but only the changed memo rows render; the keyed diff moves rows whose place
// changed. Preact renders in a microtask, before the paint.
import { h, render } from "preact"
import { memo } from "preact/compat"
import { useReducer, useLayoutEffect } from "preact/hooks"
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

interface State { score: number[]; up: ReadonlySet<number>; order: number[] }

export function mount(host: HTMLElement, data: Player[]): ScenarioApp {
  const reduce = (s: State, step: Scored): State => {
    const score = s.score.slice(), up = new Set<number>()
    for (const [i, pts] of step) { score[i]! += pts; up.add(i) }
    return { score, up, order: s.order.slice().sort(byScore((i) => score[i]!)) }
  }
  const score0 = data.map((p) => p.score)
  const init: State = { score: score0, up: new Set(), order: data.map((p) => p.i).sort(byScore((i) => score0[i]!)) }
  const api: { send?: (s: Scored) => void } = {}
  const Row = memo(function Row({ p, score, up }: { p: Player; score: number; up: boolean }) {
    return h("tr", { class: up ? UP : "" }, h("td", null, p.name), h("td", null, p.team), h("td", null, score))
  })
  function App() {
    const [s, send] = useReducer(reduce, init)
    useLayoutEffect(() => { api.send = send })
    return h("table", { class: "bt lb" }, h("tbody", null, s.order.map((i) => h(Row, { key: i, p: data[i]!, score: s.score[i]!, up: s.up.has(i) }))))
  }
  render(h(App, null), host)
  return { step: (p) => api.send!(p as Scored), destroy: () => render(null, host) }
}

// Live leaderboard, React 19, with the patterns React recommends: one useReducer state (scores, highlighted players,
// the sorted order), memo rows keyed by player with `score` and `up` props. A step renders the list component again
// (1.000 row elements made and compared) but only the changed memo rows render; the keyed diff moves rows whose place
// changed. Updates run in flushSync.
import { createElement as h, memo, useReducer, useLayoutEffect } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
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
    return h("tr", { className: up ? UP : "" }, h("td", null, p.name), h("td", null, p.team), h("td", null, score))
  })
  function App() {
    const [s, send] = useReducer(reduce, init)
    useLayoutEffect(() => { api.send = send })
    return h("table", { className: "bt lb" }, h("tbody", null, s.order.map((i) => h(Row, { key: i, p: data[i]!, score: s.score[i]!, up: s.up.has(i) }))))
  }
  const root = createRoot(host)
  flushSync(() => root.render(h(App)))
  return { step: (p) => flushSync(() => api.send!(p as Scored)), destroy: () => root.unmount() }
}

// Live leaderboard, Mithril: the scores, the highlighted players and the order are app state; a step adds the points,
// sorts the indexes from the last order on plain numbers and redraws once (m.redraw.sync). Rows are keyed by player
// and each row component skips its diff unless its score or highlight changed (onbeforeupdate), so a step patches the
// scorers' rows and the previous frame's highlights; the keyed diff moves the rows whose place changed.
import m from "mithril"
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

const RowView: m.Component<{ p: Player; score: number; up: boolean }> = {
  onbeforeupdate: (v, o) => v.attrs.score !== o.attrs.score || v.attrs.up !== o.attrs.up,
  view: ({ attrs: { p, score, up } }) => m("tr", { class: up ? UP : "" }, m("td", p.name), m("td", p.team), m("td", score)),
}
export function mount(host: HTMLElement, data: Player[]): ScenarioApp {
  const score = data.map((p) => p.score), up = data.map(() => false)
  const cmp = byScore((i) => score[i]!)
  let order = data.map((p) => p.i).sort(cmp), lit: number[] = []
  m.mount(host, { view: () => m("table.bt.lb", m("tbody", order.map((i) => m(RowView, { key: i, p: data[i]!, score: score[i]!, up: up[i]! })))) })
  return {
    step: (s) => {
      for (const i of lit) up[i] = false
      lit = (s as Scored).map(([i, n]) => { score[i]! += n; up[i] = true; return i })
      order = order.slice().sort(cmp)
      m.redraw.sync()
    },
    destroy: () => m.mount(host, null),
  }
}

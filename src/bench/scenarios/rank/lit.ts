// Live leaderboard, Lit 3: the usual Lit pattern, the scores, highlight flags and order kept in plain variables and a
// render() of the whole list per step through the repeat() directive keyed by player (rows reused and moved by key);
// the order is re-sorted from the last order on plain numbers. lit-html walks every row's values on each render and
// touches the DOM only where a value changed (the scorers' score and class, the previous frame's class). Templates in
// compiled form (../lit-tpl.ts), as the CSP refuses HTML strings.
import { render } from "lit/html.js"
import { repeat } from "lit/directives/repeat.js"
import { template, el, attr, child } from "../lit-tpl.ts"
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

export function mount(host: HTMLElement, data: Player[]): ScenarioApp {
  const row = template(el("tr", { class: attr("class") }, el("td", {}, child()), el("td", {}, child()), el("td", {}, child())))
  const page = template(el("table", { class: "bt lb" }, el("tbody", {}, child())))
  const score = data.map((p) => p.score), up = data.map(() => false)
  const cmp = byScore((i) => score[i]!)
  let order = data.map((p) => p.i).sort(cmp), lit: number[] = []
  const box = document.createElement("div")
  host.append(box)
  const draw = () => render(page(repeat(order, (i) => i, (i) => { const p = data[i]!; return row(up[i] ? UP : "", p.name, p.team, score[i]) })), box)
  draw()
  return {
    step: (s) => {
      for (const i of lit) up[i] = false
      lit = (s as Scored).map(([i, n]) => { score[i]! += n; up[i] = true; return i })
      order = order.slice().sort(cmp)
      draw()
    },
    destroy: () => { render(null, box); box.remove() },
  }
}

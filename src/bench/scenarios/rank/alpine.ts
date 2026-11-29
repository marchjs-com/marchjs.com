// Live leaderboard, Alpine.js (CSP build): the scores, the "scored this frame" flags and the order are reactive x-data;
// the order is re-sorted from the last order on plain numbers (a plain copy kept outside Alpine's proxy) and assigned
// whole. The keyed x-for reuses rows by player and moves them; each row's score text and class read their own entry,
// so only the scorers' rows and the previous frame's highlights re-run those bindings. Updates run in Alpine's
// microtask (before the paint).
import Alpine from "@alpinejs/csp"
import { el, start } from "../../apps/alpine-dom.ts"
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

interface State { order: number[]; score: number[]; up: boolean[] }
export function mount(host: HTMLElement, data: Player[]): ScenarioApp {
  // <table class="bt lb"><tbody><template x-for="i in order" :key="i">
  //   <tr :class="up[i] ? 'up' : ''"><td x-text="name(i)"></td><td x-text="team(i)"></td><td x-text="score[i]"></td></tr></template></tbody></table>
  const root = el("table", { class: "bt lb" }, el("tbody", {}, el("template", { "x-for": "i in order", "x-bind:key": "i" },
    el("tr", { "x-bind:class": `up[i] ? '${UP}' : ''` }, el("td", { "x-text": "name(i)" }), el("td", { "x-text": "team(i)" }), el("td", { "x-text": "score[i]" })))))
  const pts = data.map((p) => p.score)
  const cmp = byScore((i) => pts[i]!)
  let order = data.map((p) => p.i).sort(cmp), lit: number[] = []
  const s = start<State>(host, root, {
    order, score: pts.slice(), up: data.map(() => false),
    name: (i: number) => data[i]!.name, team: (i: number) => data[i]!.team,
  } as State)
  return {
    step: (p) => {
      for (const i of lit) s.up[i] = false
      lit = (p as Scored).map(([i, n]) => { s.score[i] = pts[i]! += n; s.up[i] = true; return i })
      s.order = order = order.slice().sort(cmp)
    },
    destroy: () => { Alpine.destroyTree(root); root.remove() },
  }
}

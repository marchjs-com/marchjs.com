// Live leaderboard, Vue 3: every player's score and "scored this frame" flag live in two reactive arrays (what the
// rows show); the order is a shallowRef holding the player indexes, re-sorted from the last order on plain numbers. A
// keyed v-for renders one row component per player (templates compiled ahead of time: vue*.template.html →
// *.render.gen.js); each row reads its own score and flag, so a step re-renders the scorers' rows and the list, whose
// keyed diff moves only the rows whose place changed. Vue renders in a microtask, before the paint.
import { createApp, defineComponent, reactive, shallowRef, markRaw } from "vue"
import { render as listRender } from "./vue.render.gen.js"
import { render as rowRender } from "./vue-row.render.gen.js"
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

export function mount(host: HTMLElement, data: Player[]): ScenarioApp {
  const players = markRaw(data.map((p) => markRaw(p)))
  const pts = data.map((p) => p.score), score = reactive(pts.slice()), up = reactive(data.map(() => false))
  const cmp = byScore((i) => pts[i]!)
  const order = shallowRef(markRaw(data.map((p) => p.i).sort(cmp)))
  let lit: number[] = []
  const RankRow = defineComponent({ props: { p: { type: Object, required: true }, score: { type: Array, required: true }, up: { type: Array, required: true } }, setup: () => ({ cls: UP }), render: rowRender })
  const App = defineComponent({ components: { RankRow }, setup: () => ({ order, players, score, up }), render: listRender })
  const app = createApp(App)
  app.mount(host)
  return {
    step: (s) => {
      for (const i of lit) up[i] = false
      lit = (s as Scored).map(([i, n]) => { score[i] = pts[i]! += n; up[i] = true; return i })
      order.value = markRaw(order.value.slice().sort(cmp))
    },
    destroy: () => app.unmount(),
  }
}

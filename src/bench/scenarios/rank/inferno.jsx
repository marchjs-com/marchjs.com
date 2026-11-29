// Live leaderboard, Inferno: the scores, the highlighted players and the order are app state; a step adds the points,
// sorts the indexes and renders the app again (render() is synchronous). Rows are keyed by player and each row skips
// its update unless its score or highlight changed (onComponentShouldUpdate), so a step patches the scorers' rows and
// the keyed diff moves the rows whose place changed. Compiled with babel-plugin-inferno (tools/gen-bench.mjs →
// inferno.gen.js).
import { render } from "inferno"
import { UP, byScore } from "./def.ts"

function Row({ p, score, up }) {
  return <tr className={up ? UP : ""}><td>{p.name}</td><td>{p.team}</td><td>{score}</td></tr>
}
const changed = (a, b) => a.score !== b.score || a.up !== b.up

export function mount(host, data) {
  const score = data.map((p) => p.score), up = data.map(() => false)
  const cmp = byScore((i) => score[i])
  let order = data.map((p) => p.i).sort(cmp), lit = []
  const draw = () => render(<table className="bt lb"><tbody $HasKeyedChildren>{order.map((i) => <Row key={i} p={data[i]} score={score[i]} up={up[i]} onComponentShouldUpdate={changed} />)}</tbody></table>, host)
  draw()
  return {
    step: (s) => {
      for (const i of lit) up[i] = false
      lit = s.map(([i, pts]) => { score[i] += pts; up[i] = true; return i })
      order = order.slice().sort(cmp)
      draw()
    },
    destroy: () => render(null, host),
  }
}

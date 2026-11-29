// Live leaderboard, plain DOM (hand-optimized): rows are cloned from one prototype, each player's row, score text and
// score are kept in arrays; a step adds the points, writes only the scorers' text and class, sorts the indexes and
// reconciles by key: it walks the new order and inserts a row only where it is not already in place.
import { UP, byScore, type Player, type Scored } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

export function mount(host: HTMLElement, data: Player[]): ScenarioApp {
  const doc = host.ownerDocument
  const table = doc.createElement("table"), tbody = doc.createElement("tbody"), proto = doc.createElement("tr")
  table.className = "bt lb"; table.append(tbody)
  for (let k = 0; k < 3; k++) { const td = doc.createElement("td"); td.append(""); proto.append(td) }
  const score = data.map((p) => p.score), rows: HTMLTableRowElement[] = [], texts: Text[] = []
  for (const p of data) {
    const tr = proto.cloneNode(true) as HTMLTableRowElement, td = tr.cells
    ;(td[0]!.firstChild as Text).data = p.name
    ;(td[1]!.firstChild as Text).data = p.team
    const t = td[2]!.firstChild as Text
    t.data = String(p.score)
    rows.push(tr); texts.push(t)
  }
  const cmp = byScore((i) => score[i]!)
  let order = data.map((p) => p.i).sort(cmp)
  for (const i of order) tbody.append(rows[i]!)
  host.append(table)
  let lit: number[] = []
  return {
    step: (s) => {
      for (const i of lit) rows[i]!.className = ""
      lit = []
      for (const [i, pts] of s as Scored) { score[i]! += pts; texts[i]!.data = String(score[i]); rows[i]!.className = UP; lit.push(i) }
      order = order.slice().sort(cmp)
      let cur = tbody.firstChild
      for (const i of order) { const tr = rows[i]!; if (tr === cur) cur = cur.nextSibling; else tbody.insertBefore(tr, cur) }
    },
    destroy: () => table.remove(),
  }
}

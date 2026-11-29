// To-do list, Inferno: the items (immutable records), the filter and the open count are app state; an action replaces
// the record it changes and renders the app again (render() is synchronous). Rows are keyed by id and each row skips
// its update unless its record changed (onComponentShouldUpdate), so a tick patches one row and the count; a filter
// change is a keyed diff. Compiled with babel-plugin-inferno (tools/gen-bench.mjs → inferno.gen.js).
import { render } from "inferno"
import { DONE, shows, left } from "./def.ts"

function Item({ t }) {
  return <li className={t.done ? DONE : ""}><input type="checkbox" checked={t.done} /><span>{t.text}</span></li>
}
const changed = (a, b) => a.t !== b.t

export function mount(host, data) {
  let items = data.map((t) => ({ ...t })), f = 0
  let open = items.filter((t) => !t.done).length
  const swap = (id, fn) => { items = items.map((t) => (t.id === id ? fn(t) : t)) }
  const draw = () => render(
    <div className="td">
      <ul className="td-list" $HasKeyedChildren>{items.filter((t) => shows(f, t.done)).map((t) => <Item key={t.id} t={t} onComponentShouldUpdate={changed} />)}</ul>
      <p className="td-left">{left(open)}</p>
    </div>, host)
  draw()
  return {
    step: (a) => {
      if (a.t === "toggle") swap(a.id, (t) => { open += t.done ? 1 : -1; return { ...t, done: !t.done } })
      else if (a.t === "add") { items = [...items, { id: a.id, text: a.text, done: false }]; open++ }
      else if (a.t === "del") { const t = items.find((x) => x.id === a.id); if (!t.done) open--; items = items.filter((x) => x !== t) }
      else if (a.t === "filter") f = a.f
      else swap(a.id, (t) => ({ ...t, text: a.text }))
      draw()
    },
    destroy: () => render(null, host),
  }
}

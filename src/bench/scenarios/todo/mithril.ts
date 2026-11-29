// To-do list, Mithril: the items (immutable records), the filter and the open count are app state; an action replaces
// the record it changes. One redraw (m.redraw.sync) per action; rows are keyed by id and each row component skips its
// diff unless its record changed (onbeforeupdate), so a tick patches one row and the count; a filter change is a keyed
// diff.
import m from "mithril"
import { DONE, shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

const Item: m.Component<{ t: Todo }> = {
  onbeforeupdate: (v, o) => v.attrs.t !== o.attrs.t,
  view: ({ attrs: { t } }) => m("li", { class: t.done ? DONE : "" }, m("input", { type: "checkbox", checked: t.done }), m("span", t.text)),
}
export function mount(host: HTMLElement, data: Todo[]): ScenarioApp {
  let items = data.map((t) => ({ ...t })), f: Filter = 0
  let open = items.filter((t) => !t.done).length
  const swap = (id: number, fn: (t: Todo) => Todo) => { items = items.map((t) => (t.id === id ? fn(t) : t)) }
  m.mount(host, { view: () => m("div.td", m("ul.td-list", (f === 0 ? items : items.filter((t) => shows(f, t.done))).map((t) => m(Item, { key: t.id, t }))), m("p.td-left", left(open))) })
  return {
    step: (p) => {
      const a = p as Act
      if (a.t === "toggle") swap(a.id, (t) => { open += t.done ? 1 : -1; return { ...t, done: !t.done } })
      else if (a.t === "add") { items = [...items, { id: a.id, text: a.text, done: false }]; open++ }
      else if (a.t === "del") { const t = items.find((x) => x.id === a.id)!; if (!t.done) open--; items = items.filter((x) => x !== t) }
      else if (a.t === "filter") f = a.f
      else swap(a.id, (t) => ({ ...t, text: a.text }))
      m.redraw.sync()
    },
    destroy: () => m.mount(host, null),
  }
}

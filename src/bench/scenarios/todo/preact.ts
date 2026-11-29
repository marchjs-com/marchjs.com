// To-do list, Preact 10, the same pattern as React: one useReducer state (immutable items, the filter), the visible
// list and the open count in useMemo, and memo rows keyed by id that take their record. An action renders the list
// component again (the visible row elements made and compared) but only the changed memo row renders; a filter change
// is a keyed diff. Preact renders in a microtask, before the paint.
import { h, render } from "preact"
import { memo } from "preact/compat"
import { useMemo, useReducer, useLayoutEffect } from "preact/hooks"
import { DONE, shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

interface State { items: Todo[]; f: Filter }
const reduce = (s: State, a: Act): State => {
  switch (a.t) {
    case "toggle": return { ...s, items: s.items.map((t) => (t.id === a.id ? { ...t, done: !t.done } : t)) }
    case "add": return { ...s, items: [...s.items, { id: a.id, text: a.text, done: false }] }
    case "del": return { ...s, items: s.items.filter((t) => t.id !== a.id) }
    case "filter": return { ...s, f: a.f }
    case "edit": return { ...s, items: s.items.map((t) => (t.id === a.id ? { ...t, text: a.text } : t)) }
  }
}

export function mount(host: HTMLElement, data: Todo[]): ScenarioApp {
  const api: { send?: (a: Act) => void } = {}
  const Item = memo(function Item({ t }: { t: Todo }) {
    return h("li", { class: t.done ? DONE : "" }, h("input", { type: "checkbox", checked: t.done }), h("span", null, t.text))
  })
  function App() {
    const [s, send] = useReducer(reduce, { items: data.map((t) => ({ ...t })), f: 0 })
    const visible = useMemo(() => (s.f === 0 ? s.items : s.items.filter((t) => shows(s.f, t.done))), [s.items, s.f])
    const open = useMemo(() => s.items.filter((t) => !t.done).length, [s.items])
    useLayoutEffect(() => { api.send = send })
    return h("div", { class: "td" },
      h("ul", { class: "td-list" }, visible.map((t) => h(Item, { key: t.id, t }))),
      h("p", { class: "td-left" }, left(open)))
  }
  render(h(App, null), host)
  return { step: (p) => api.send!(p as Act), destroy: () => render(null, host) }
}

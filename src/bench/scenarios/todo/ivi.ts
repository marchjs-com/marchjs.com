// To-do list, ivi: the items (immutable records), the filter and the open count are app state; an action replaces the
// record it changes and updates the app again (synchronously in update()). A keyed List() reuses rows by id and each
// row component skips its update unless its record changed, so a tick patches one row and the count; a filter change
// is a keyed diff. Templates compiled with ivi's template compiler (tools/gen-bench.mjs → ivi.gen.js).
import { createRoot, update, component, List, html } from "ivi"
import { DONE, shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

// the checkbox is its own template: ivi's compiler writes "<input></input>", which the DOM-template step
// (tools/gen-bench.mjs, htmlToDom) reads as closing the row when the input sits inside it
const Item = component<Todo>(() => (t) => html`<li class=${t.done ? DONE : ""}>${html`<input type="checkbox" .checked=${t.done} />`}<span>${t.text}</span></li>`,
  (a, b) => a === b)

export function mount(host: HTMLElement, data: Todo[]): ScenarioApp {
  let items = data.map((t) => ({ ...t })), f: Filter = 0
  let open = items.filter((t) => !t.done).length
  const swap = (id: number, fn: (t: Todo) => Todo) => { items = items.map((t) => (t.id === id ? fn(t) : t)) }
  const byId = (t: Todo) => t.id
  const root = createRoot(host)
  const draw = () => update(root, html`<div class="td"><ul class="td-list">${List(f === 0 ? items : items.filter((t) => shows(f, t.done)), byId, (t) => Item(t))}</ul><p class="td-left">${left(open)}</p></div>`)
  draw()
  return {
    step: (p) => {
      const a = p as Act
      if (a.t === "toggle") swap(a.id, (t) => { open += t.done ? 1 : -1; return { ...t, done: !t.done } })
      else if (a.t === "add") { items = [...items, { id: a.id, text: a.text, done: false }]; open++ }
      else if (a.t === "del") { const t = items.find((x) => x.id === a.id)!; if (!t.done) open--; items = items.filter((x) => x !== t) }
      else if (a.t === "filter") f = a.f
      else swap(a.id, (t) => ({ ...t, text: a.text }))
      draw()
    },
    destroy: () => update(root, null),
  }
}

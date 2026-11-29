// To-do list, Alpine.js (CSP build): the items (each a reactive object) and the filter are reactive x-data; the keyed
// x-for draws visible(), which with "all" is the items array itself (Alpine has no derived state, so the list binding
// re-runs when the array or the filter changes, not on a tick or a rename). Each row's class, checkbox and text read
// its own item, so a tick re-runs that row's bindings and the count (open() counts the items' flags). Updates run in
// Alpine's microtask (before the paint).
import Alpine from "@alpinejs/csp"
import { el, start } from "../../apps/alpine-dom.ts"
import { DONE, shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

interface State { items: Todo[]; f: Filter; visible(): Todo[]; open(): number }
export function mount(host: HTMLElement, data: Todo[]): ScenarioApp {
  // <div class="td"><ul class="td-list"><template x-for="t in visible()" :key="t.id"><li :class="t.done ? 'done' : ''">
  //   <input type="checkbox" :checked="t.done"><span x-text="t.text"></span></li></template></ul><p class="td-left" x-text="text(open())"></p></div>
  const root = el("div", { class: "td" }, el("ul", { class: "td-list" }, el("template", { "x-for": "t in visible()", "x-bind:key": "t.id" },
    el("li", { "x-bind:class": `t.done ? '${DONE}' : ''` }, el("input", { type: "checkbox", "x-bind:checked": "t.done" }), el("span", { "x-text": "t.text" })))),
    el("p", { class: "td-left", "x-text": "text(open())" }))
  const s = start<State>(host, root, {
    items: data.map((t) => ({ ...t })), f: 0,
    visible(this: State) { const f = this.f; return f === 0 ? this.items : this.items.filter((t) => shows(f, t.done)) },
    open(this: State) { let n = 0; for (const t of this.items) if (!t.done) n++; return n },
    text: left,
  } as State)
  const find = (id: number) => s.items.find((t) => t.id === id)!
  return {
    step: (p) => {
      const a = p as Act
      if (a.t === "toggle") { const t = find(a.id); t.done = !t.done }
      else if (a.t === "add") s.items.push({ id: a.id, text: a.text, done: false })
      else if (a.t === "del") s.items.splice(s.items.findIndex((t) => t.id === a.id), 1)
      else if (a.t === "filter") s.f = a.f
      else find(a.id).text = a.text
    },
    destroy: () => { Alpine.destroyTree(root); root.remove() },
  }
}

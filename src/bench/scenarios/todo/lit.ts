// To-do list, Lit 3: the usual Lit pattern, the items (plain records) and the filter kept in plain variables and a
// render() of the whole list per step through the repeat() directive keyed by id (rows reused and moved by key); the
// open count is counted from the items in that render. lit-html walks every visible row's values on each render and
// touches the DOM only where a value changed, so a tick writes one row's class and checkbox and the count. Templates in
// compiled form (../lit-tpl.ts), as the CSP refuses HTML strings; that form has attribute parts only, so the checkbox
// is bound through its "checked" attribute (present or `nothing`), which an untouched checkbox's state follows.
import { render, nothing } from "lit/html.js"
import { repeat } from "lit/directives/repeat.js"
import { template, el, attr, child } from "../lit-tpl.ts"
import { DONE, shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

export function mount(host: HTMLElement, data: Todo[]): ScenarioApp {
  const row = template(el("li", { class: attr("class") }, el("input", { type: "checkbox", checked: attr("checked") }), el("span", {}, child())))
  const page = template(el("div", { class: "td" }, el("ul", { class: "td-list" }, child()), el("p", { class: "td-left" }, child())))
  const items = data.map((t) => ({ ...t })), byId = new Map(items.map((t) => [t.id, t]))
  let f: Filter = 0
  const box = document.createElement("div")
  host.append(box)
  const draw = () => {
    let open = 0
    for (const t of items) if (!t.done) open++
    const visible = f === 0 ? items : items.filter((t) => shows(f, t.done))
    render(page(repeat(visible, (t) => t.id, (t) => row(t.done ? DONE : "", t.done ? "" : nothing, t.text)), left(open)), box)
  }
  draw()
  return {
    step: (p) => {
      const a = p as Act
      if (a.t === "toggle") { const t = byId.get(a.id)!; t.done = !t.done }
      else if (a.t === "add") { const t = { id: a.id, text: a.text, done: false }; items.push(t); byId.set(t.id, t) }
      else if (a.t === "del") { const t = byId.get(a.id)!; byId.delete(a.id); items.splice(items.indexOf(t), 1) }
      else if (a.t === "filter") f = a.f
      else byId.get(a.id)!.text = a.text
      draw()
    },
    destroy: () => { render(null, box); box.remove() },
  }
}

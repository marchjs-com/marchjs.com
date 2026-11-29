// To-do list, plain DOM (hand-optimized): rows are cloned from one prototype and kept by id with their checkbox and
// text node; a tick writes that row's checkbox and class and a running open count; a filter change reconciles by key
// (rows that left are removed, the others put in order, a row already in place is not touched).
import { DONE, shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

interface Row { t: Todo; li: HTMLLIElement; box: HTMLInputElement; text: Text }

export function mount(host: HTMLElement, data: Todo[]): ScenarioApp {
  const doc = host.ownerDocument
  const root = doc.createElement("div"), ul = doc.createElement("ul"), foot = doc.createElement("p"), proto = doc.createElement("li")
  root.className = "td"; ul.className = "td-list"; foot.className = "td-left"
  const pbox = doc.createElement("input"), pspan = doc.createElement("span")
  pbox.type = "checkbox"; pspan.append(""); proto.append(pbox, pspan)
  const byId = new Map<number, Row>()
  let list: Row[] = [], f: Filter = 0, open = 0
  const make = (t: Todo): Row => {
    const li = proto.cloneNode(true) as HTMLLIElement, box = li.firstChild as HTMLInputElement, text = li.lastChild!.firstChild as Text
    text.data = t.text
    if (t.done) { li.className = DONE; box.checked = true } else open++
    const r = { t, li, box, text }
    byId.set(t.id, r)
    return r
  }
  list = data.map((t) => make({ ...t }))
  for (const r of list) ul.append(r.li)
  const count = foot.appendChild(doc.createTextNode(left(open)))
  root.append(ul, foot)
  host.append(root)
  const reconcile = () => {
    let cur = ul.firstChild
    for (const r of list) {
      if (!shows(f, r.t.done)) { if (r.li.parentNode) { if (r.li === cur) cur = cur.nextSibling; r.li.remove() } continue }
      if (r.li === cur) cur = cur.nextSibling
      else ul.insertBefore(r.li, cur)
    }
  }
  return {
    step: (p) => {
      const a = p as Act
      if (a.t === "toggle") {
        const r = byId.get(a.id)!, d = (r.t.done = !r.t.done)
        r.box.checked = d; r.li.className = d ? DONE : ""; open += d ? -1 : 1
        // the open / done view: it leaves, or comes in at its place
        if (f !== 0) { if (shows(f, d)) reconcile(); else r.li.remove() }
      } else if (a.t === "add") {
        const r = make({ id: a.id, text: a.text, done: false })
        list.push(r)
        if (f !== 2) ul.append(r.li)
      } else if (a.t === "del") {
        const r = byId.get(a.id)!
        byId.delete(a.id); list.splice(list.indexOf(r), 1); r.li.remove()
        if (!r.t.done) open--
      } else if (a.t === "filter") { f = a.f; reconcile() }
      else { const r = byId.get(a.id)!; r.t.text = a.text; r.text.data = a.text }
      count.data = left(open)
    },
    destroy: () => root.remove(),
  }
}

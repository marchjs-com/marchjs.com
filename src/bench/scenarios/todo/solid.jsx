// To-do list, SolidJS: every item's text and done flag are signals and the list and the filter are signals too; the
// visible items are a memo (with "all" it is the list itself) and the open count is a memo over the items' flags.
// <For> adds and removes only the items whose visibility changed. Compiled with babel-preset-solid
// (tools/gen-bench.mjs → solid.gen.js).
import { createSignal, createMemo, batch } from "solid-js"
import { render, For } from "solid-js/web"
import { DONE, shows, left } from "./def.ts"

export function mount(host, data) {
  let step
  const dispose = render(() => {
    const byId = new Map()
    const make = (t) => { const [text, setText] = createSignal(t.text), [done, setDone] = createSignal(t.done); const it = { id: t.id, text, setText, done, setDone }; byId.set(t.id, it); return it }
    const [items, setItems] = createSignal(data.map(make))
    const [f, setF] = createSignal(0)
    const visible = createMemo(() => { const v = f(), all = items(); return v === 0 ? all : all.filter((t) => shows(v, t.done())) })
    const open = createMemo(() => { let n = 0; for (const t of items()) if (!t.done()) n++; return n })
    step = (a) => batch(() => {
      if (a.t === "toggle") { const it = byId.get(a.id); it.setDone(!it.done()) }
      else if (a.t === "add") setItems([...items(), make({ id: a.id, text: a.text, done: false })])
      else if (a.t === "del") { const it = byId.get(a.id); byId.delete(a.id); setItems(items().filter((x) => x !== it)) }
      else if (a.t === "filter") setF(a.f)
      else byId.get(a.id).setText(a.text)
    })
    return (
      <div class="td">
        <ul class="td-list"><For each={visible()}>{(it) => <li class={it.done() ? DONE : ""}><input type="checkbox" checked={it.done()} /><span>{it.text()}</span></li>}</For></ul>
        <p class="td-left">{left(open())}</p>
      </div>
    )
  }, host)
  return { step: (a) => step(a), destroy: dispose }
}

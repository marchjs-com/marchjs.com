// To-do list, March: every item's text and done flag are signals and the list and the filter are signals too; the
// visible items are a computed list (with "all" it is the list itself, so ticking an item does not filter again) and
// the open count is a computed over the items' flags. A keyed <For> adds and removes only the items whose visibility
// changed; ticking an item writes that row's checkbox and class and the count.
import { render, signal, computed, batch, For, type Signal } from "march"
import { DONE, shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

interface Item { id: number; text: Signal<string>; done: Signal<boolean> }

export function mount(host: HTMLElement, data: Todo[]): ScenarioApp {
  const byId = new Map<number, Item>()
  const make = (t: Todo): Item => { const it = { id: t.id, text: signal(t.text), done: signal(t.done) }; byId.set(t.id, it); return it }
  let $items: Item[] = data.map(make)
  let $f: Filter = 0
  const visible = computed(() => { const f = $f, all = $items; return f === 0 ? all : all.filter((t) => shows(f, t.done())) })
  const open = computed(() => { let n = 0; for (const t of $items) if (!t.done()) n++; return n })
  const dispose = render(() => <div class="td">
    <ul class="td-list"><For each={visible()}>{(t) => { const it = t(); return <li class={it.done() ? DONE : ""}><input type="checkbox" checked={it.done()} /><span>{it.text()}</span></li> }}</For></ul>
    <p class="td-left">{left(open())}</p>
  </div>, host)
  return {
    step: (p) => batch(() => {
      const a = p as Act
      if (a.t === "toggle") { const d = byId.get(a.id)!.done; d.set(!d.peek()) }
      else if (a.t === "add") $items = [...$items, make({ id: a.id, text: a.text, done: false })]
      else if (a.t === "del") { const it = byId.get(a.id)!; byId.delete(a.id); $items = $items.filter((x) => x !== it) }
      else if (a.t === "filter") $f = a.f
      else byId.get(a.id)!.text.set(a.text)
    }),
    destroy: dispose,
  }
}

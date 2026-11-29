// To-do list, Angular: every item's text and done flag are signals and the list and the filter are signals too; the
// visible items are a computed() (with "all" it is the list itself, so ticking an item does not filter again) and the
// open count is a computed() over the items' flags. A @for tracked by id adds and removes only the items whose
// visibility changed; a tick refreshes one row's view and the count, not the list. Compiled ahead of time with the
// benchmark app (tools/gen-bench.mjs → ../../apps/angular.gen.js).
import { ChangeDetectionStrategy, Component, Input, computed, signal, type WritableSignal } from "@angular/core"
import { mountRoot } from "../angular-host.ts"
import { DONE, shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

interface Item { id: number; text: WritableSignal<string>; done: WritableSignal<boolean> }

@Component({
  selector: "bench-todo", changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="td"><ul class="td-list">@for (t of visible(); track t.id) {<li [class]="t.done() ? done : ''"><input type="checkbox" [checked]="t.done()" /><span>{{ t.text() }}</span></li>}</ul><p class="td-left">{{ text(open()) }}</p></div>`,
})
class Todos {
  @Input({ required: true }) items!: WritableSignal<Item[]>
  readonly f = signal<Filter>(0)
  readonly visible = computed(() => { const f = this.f(), all = this.items(); return f === 0 ? all : all.filter((t) => shows(f, t.done())) })
  readonly open = computed(() => { let n = 0; for (const t of this.items()) if (!t.done()) n++; return n })
  readonly done = DONE
  readonly text = left
}

export async function mount(host: HTMLElement, data: Todo[]): Promise<ScenarioApp> {
  const byId = new Map<number, Item>()
  const make = (t: Todo): Item => { const it = { id: t.id, text: signal(t.text), done: signal(t.done) }; byId.set(t.id, it); return it }
  const items = signal(data.map(make))
  const app = await mountRoot(Todos, host, "bench-todo", { items })
  const g = app.instance
  return {
    step: (p) => app.now(() => {
      const a = p as Act
      if (a.t === "toggle") byId.get(a.id)!.done.update((d) => !d)
      else if (a.t === "add") items.update((l) => [...l, make({ id: a.id, text: a.text, done: false })])
      else if (a.t === "del") { const it = byId.get(a.id)!; byId.delete(a.id); items.update((l) => l.filter((x) => x !== it)) }
      else if (a.t === "filter") g.f.set(a.f)
      else byId.get(a.id)!.text.set(a.text)
    }),
    destroy: app.destroy,
  }
}

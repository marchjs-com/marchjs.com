// To-do list, Vue 3: every item is a reactive object in a reactive array and the filter lives in a reactive object; the
// visible items are a computed value (with "all" it is the array itself, so ticking an item does not filter again) and
// the open count is a computed over the items' flags. A keyed v-for renders one row component per item, which reads its
// own item's text and flag, and the count is its own component (templates compiled ahead of time: vue*.template.html →
// *.render.gen.js), so a tick re-renders one row and the count, not the list. Vue renders in a microtask, before the
// paint.
import { createApp, defineComponent, reactive, computed } from "vue"
import { render as listRender } from "./vue.render.gen.js"
import { render as itemRender } from "./vue-item.render.gen.js"
import { render as leftRender } from "./vue-left.render.gen.js"
import { shows, left, type Todo, type Act, type Filter } from "./def.ts"
import type { ScenarioApp } from "../core.ts"

export function mount(host: HTMLElement, data: Todo[]): ScenarioApp {
  const byId = new Map<number, Todo>()
  const make = (t: Todo): Todo => { const it = reactive({ ...t }); byId.set(t.id, it); return it }
  const items = reactive(data.map(make))
  const st = reactive({ f: 0 as Filter })
  const visible = computed(() => { const f = st.f; return f === 0 ? items : items.filter((t) => shows(f, t.done)) })
  const open = computed(() => { let n = 0; for (const t of items) if (!t.done) n++; return n })
  const TodoItem = defineComponent({ props: { t: { type: Object, required: true } }, render: itemRender })
  const TodoLeft = defineComponent({ setup: () => ({ open, text: left }), render: leftRender })
  const App = defineComponent({ components: { TodoItem, TodoLeft }, setup: () => ({ visible }), render: listRender })
  const app = createApp(App)
  app.mount(host)
  return {
    step: (p) => {
      const a = p as Act
      if (a.t === "toggle") { const t = byId.get(a.id)!; t.done = !t.done }
      else if (a.t === "add") items.push(make({ id: a.id, text: a.text, done: false }))
      else if (a.t === "del") { const t = byId.get(a.id)!; byId.delete(a.id); items.splice(items.indexOf(t), 1) }
      else if (a.t === "filter") st.f = a.f
      else byId.get(a.id)!.text = a.text
    },
    destroy: () => app.unmount(),
  }
}

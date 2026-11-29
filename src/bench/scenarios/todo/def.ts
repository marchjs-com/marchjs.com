// Scenario: a to-do list (see ../core.ts for how scenarios are measured).
import { rng } from "../../core.ts"
import type { Scenario } from "../core.ts"

/** One to-do; ids grow as items are added. */
export interface Todo { id: number; text: string; done: boolean }
/** Which items show: all, the open ones, the finished ones. */
export type Filter = 0 | 1 | 2
/** One user action: tick or untick, add at the end, delete, switch the filter, rename. */
export type Act =
  | { t: "toggle"; id: number }
  | { t: "add"; id: number; text: string }
  | { t: "del"; id: number }
  | { t: "filter"; f: Filter }
  | { t: "edit"; id: number; text: string }
export const FILTERS = ["Tümü", "Açık", "Biten"]
const WORDS = ["fatura", "rapor", "toplantı", "alışveriş", "spor", "kitap", "e-posta", "randevu", "sunum", "ödev", "temizlik", "yemek", "telefon", "plan", "kargo", "bahçe"]
/** default size and the large size */
export const COUNT = 1_000, LARGE = 5_000
/** Row class of a finished item. */
export const DONE = "done"
export const shows = (f: Filter, done: boolean): boolean => f === 0 || (f === 1 ? !done : done)
export const left = (n: number): string => `${n} görev kaldı`

/** The model the plan and the check replay (each app keeps its own state in its own way). */
function apply(m: { todos: Todo[]; f: Filter }, a: Act): void {
  if (a.t === "toggle") { const t = m.todos.find((x) => x.id === a.id)!; t.done = !t.done }
  else if (a.t === "add") m.todos.push({ id: a.id, text: a.text, done: false })
  else if (a.t === "del") m.todos.splice(m.todos.findIndex((x) => x.id === a.id), 1)
  else if (a.t === "filter") m.f = a.f
  else m.todos.find((x) => x.id === a.id)!.text = a.text
}

export const todo: Scenario<Todo[], Act> = {
  id: "todo", label: "Yapılacaklar listesi", steps: 120, warm: 10,
  desc: "1.000 maddelik yapılacaklar listesi, günlük bir uygulamanın en sık yaptığı işler: her karede bir kullanıcı eylemi; çoğu bir maddeyi işaretler ya da işaretini kaldırır, ayrıca madde eklenir, silinir, yeniden adlandırılır ve görünüm Tümü / Açık / Biten arasında değişir. Alttaki \"görev kaldı\" sayısı her eylemde güncel kalır. Ölçülen: kare süresi (işlem + boyama) ve 16,7 ms'yi aşan kare sayısı. Maddeler kimliğe göre anahtarlıdır: süzgeç değişince yalnız görünürlüğü değişen maddeler eklenir ya da çıkarılır.",
  large: { label: "5.000 madde", note: "5.000 maddede süzgeç değişimi binlerce satır ekleyip çıkarır; tarayıcının yerleşim işi büyür." },
  data(seed, large) {
    const r = rng(seed), w = () => WORDS[Math.floor(r() * WORDS.length)]!
    return Array.from({ length: large ? LARGE : COUNT }, (_, i) => ({ id: i + 1, text: `${w()} ${w()} ${i + 1}`, done: r() < 0.3 }))
  },
  plan(data, seed, count) {
    const r = rng(seed + 1), w = () => WORDS[Math.floor(r() * WORDS.length)]!
    const m = { todos: data.map((x) => ({ ...x })), f: 0 as Filter }
    let next = data.length + 1, f: Filter = 0
    return Array.from({ length: count }, (_, k) => {
      const x = r(), pick = () => m.todos[Math.floor(r() * m.todos.length)]!.id
      let a: Act
      // the filter turns every 15 steps (all → open → done → all…): the big changes of the list
      if (k % 15 === 14) a = { t: "filter", f: (f = ((f + 1) % 3) as Filter) }
      else if (x < 0.7) a = { t: "toggle", id: pick() }
      else if (x < 0.8) a = { t: "add", id: next++, text: `${w()} ${w()} yeni` }
      else if (x < 0.9) a = { t: "del", id: pick() }
      else a = { t: "edit", id: pick(), text: `${w()} ${w()} düzenlendi` }
      apply(m, a)
      return a
    })
  },
  check(host, data, applied) {
    const m = { todos: data.map((x) => ({ ...x })), f: 0 as Filter }
    for (const a of applied) apply(m, a)
    const want = m.todos.filter((x) => shows(m.f, x.done))
    const rows = host.querySelectorAll(".td-list li")
    if (rows.length !== want.length) return false
    for (let k = 0; k < rows.length; k++) {
      const li = rows[k]!, t = want[k]!, box = li.querySelector("input") as HTMLInputElement | null
      if (!box || box.checked !== t.done || li.querySelector("span")?.textContent !== t.text || (li.className === DONE) !== t.done) return false
    }
    return host.querySelector(".td-left")?.textContent === left(m.todos.filter((x) => !x.done).length)
  },
}

export default todo

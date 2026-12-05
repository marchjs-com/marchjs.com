// Showcase stage for FilterChipBar: a task list filtered by chips (status, owner, labels). The options change single /
// multiple choice, removable applied filters, selected-first ordering, overflow, counts, size and motion; the list
// under the bar follows the selection.
import { FilterChipBar } from "march/components/workspace/filter-chip-bar"
import { alertCircle, user, clock, tag, star, checkCircle, flag, users } from "march/icons"

export const code = `<FilterChipBar bind:value={$filters} options={filters} />`

type V = { multiple: boolean; removable: boolean; selectedFirst: boolean; overflow: string; counts: boolean; size: string; motion: boolean }

const TASKS = [
  { id: 1, title: "Ödeme sayfası hatası", tags: ["open", "urgent", "mine"] },
  { id: 2, title: "Yeni karşılama e-postası", tags: ["open", "design"] },
  { id: 3, title: "Arama sonuçları yavaş", tags: ["open", "urgent", "backend"] },
  { id: 4, title: "Fatura PDF'inde logo", tags: ["done", "design", "mine"] },
  { id: 5, title: "Mobil menü kayıyor", tags: ["open", "mine", "frontend"] },
  { id: 6, title: "Veri yedeği planı", tags: ["waiting", "backend"] },
  { id: 7, title: "Erişilebilirlik denetimi", tags: ["waiting", "frontend", "starred"] },
  { id: 8, title: "Kampanya görselleri", tags: ["done", "design", "starred"] },
]
const count = (v: string) => TASKS.filter((t) => t.tags.includes(v)).length
const OPTIONS = [
  { value: "open", label: "Açık", icon: alertCircle, count: count("open") },
  { value: "mine", label: "Bana atanan", icon: user, count: count("mine") },
  { value: "urgent", label: "Acil", icon: flag, tone: "danger" as const, count: count("urgent") },
  { value: "waiting", label: "Bekleyen", icon: clock, count: count("waiting") },
  { value: "done", label: "Biten", icon: checkCircle, tone: "success" as const, count: count("done") },
  { value: "starred", label: "Yıldızlı", icon: star, count: count("starred") },
  { value: "design", label: "Tasarım", icon: tag, count: count("design") },
  { value: "frontend", label: "Ön yüz", icon: tag, count: count("frontend") },
  { value: "backend", label: "Arka uç", icon: tag, count: count("backend") },
  { value: "team", label: "Ekibim", icon: users, count: 0, disabled: true },
]

export default function FilterChipBarDemo(props: { values: V }) {
  let $picked: string[] = ["open"]
  const shown = () => TASKS.filter((t) => $picked.every((p) => t.tags.includes(p)))
  return <div class="sc-col" sx={{ gap: 3 }} style={{ maxWidth: "44rem" }}>
    {() => {
      const v = props.values
      return <FilterChipBar options={OPTIONS} value={v.multiple ? $picked : $picked[0] ?? null}
        setValue={(x) => { $picked = Array.isArray(x) ? x : x ? [x] : [] }}
        multiple={v.multiple} removable={v.removable} selectedFirst={v.selectedFirst} overflow={v.overflow as "scroll"} max={4}
        counts={v.counts} size={v.size as "md"} motion={v.motion ? "pop" : false} />
    }}
    <span class="sc-strip-label" aria-live="polite">{() => `${shown().length} görev`}</span>
    <ul sx={{ flex: "col", gap: 1, p: 0, m: 0 }} style={{ listStyle: "none" }}>
      {() => shown().map((t) => <li sx={{ p: 2 }} style={{ background: "var(--m-surface-2)", borderRadius: "8px" }}>{t.title}</li>)}
    </ul>
  </div>
}

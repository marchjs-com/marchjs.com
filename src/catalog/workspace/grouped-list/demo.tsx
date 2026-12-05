// Showcase stage for GroupedList: a team directory grouped by first letter (with the A–Z rail) or by team (drag people
// between teams). The options change the grouping, selection, the rail, dragging, folding, counts, row size and motion;
// the strip says who is selected and what the last move was.
import { GroupedList } from "march/components/workspace/grouped-list"
import { applyDrop } from "march/behaviors/sortable"
import { Avatar } from "march/ui"

export const code = `<GroupedList items={people} index selection="multiple" bind:value={$picked} />`

type V = { groupBy: string; selection: string; index: boolean; sortable: boolean; collapsible: boolean; counts: boolean; size: string; motion: boolean }
type P = { id: string; name: string; role: string; team: string }

const PEOPLE: P[] = [
  ["Ayşe Demir", "Tasarım lideri", "Tasarım"], ["Ahmet Kaya", "Ön yüz", "Web"], ["Burak Şahin", "Arka uç", "Altyapı"], ["Can Yılmaz", "Mobil", "Web"],
  ["Çağla Er", "Ürün", "Ürün"], ["Deniz Ak", "Araştırma", "Tasarım"], ["Ece Tunç", "Veri", "Altyapı"], ["Emre Koç", "Ön yüz", "Web"],
  ["Gökhan Uz", "DevOps", "Altyapı"], ["İpek Ay", "İçerik", "Ürün"], ["Kemal Taş", "Güvenlik", "Altyapı"], ["Mert Çelik", "Mobil", "Web"],
  ["Özge Kılıç", "Görsel tasarım", "Tasarım"], ["Selin Ateş", "Ürün", "Ürün"], ["Şule Kurt", "Test", "Web"], ["Zeynep Ulu", "Yönetici", "Ürün"],
].map(([name, role, team], i) => ({ id: `p${i}`, name, role, team }))

export default function GroupedListDemo(props: { values: V }) {
  let $people: P[] = PEOPLE
  let $picked: string[] = []
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }} style={{ maxWidth: "30rem" }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || ($picked.length ? `${$picked.length} kişi seçili` : "Bir kişi seçin ya da sürükleyin")}</span>
    {() => {
      const v = props.values
      const byTeam = v.groupBy === "team"
      const teams = ["Tasarım", "Web", "Ürün", "Altyapı"]
      return <GroupedList height="24rem" itemKey={(p: P) => p.id} title={(p: P) => p.name} sub={(p: P) => p.role}
        lead={(p: P) => <Avatar name={p.name} size="sm" />}
        items={byTeam ? undefined : $people}
        groups={byTeam ? teams.map((t) => ({ id: t, title: t, items: $people.filter((p) => p.team === t) })) : undefined}
        selection={v.selection as "none"} value={$picked} setValue={(k) => { $picked = k }}
        index={v.index && !byTeam} sortable={v.sortable && byTeam} collapsible={v.collapsible} counts={v.counts}
        size={v.size as "md"} motion={v.motion}
        onDrop={(d) => {
          const lists = Object.fromEntries(teams.map((t) => [t, $people.filter((p) => p.team === t)]))
          const next = applyDrop(lists, d, (p) => p.id)
          $people = teams.flatMap((t) => (next[t] ?? []).map((p) => ({ ...p, team: t })))
          $last = d.from === d.to ? "Sıra değişti" : `${d.from} → ${d.to}`
        }} />
    }}
  </div>
}

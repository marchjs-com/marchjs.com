// Showcase stage for TreeSelect: who gets the meeting invite. Check a whole team (its people follow; a partly checked
// team shows a dash), filter by a name, remove a chip to drop that team. Elif is on leave (a disabled node). With
// "Çoklu seçim" off it picks one person. Every option goes to the component; the strip shows the stored ids.
import { TreeSelect } from "march/components/entry/tree-select"
import { Field } from "march/forms"
import { TEAMS } from "./playground.ts"

export const code = `<Field label="Davetliler">
  <TreeSelect nodes={teams} multiple bind:value={$people} maxChips={3} />
</Field>`

type V = { multiple: boolean; cascade: boolean; leavesOnly: boolean; maxChips: number; search: boolean; clearable: boolean; size: string; motion: string; disabled: boolean }

export default function TreeSelectDemo(props: { values: V }) {
  let $people: string[] = ["ayse", "mert", "zeynep", "deniz"]
  let $one: string | null = "can"
  return <div class="sc-col" sx={{ gap: 2 }} style={{ maxWidth: "28rem" }}>
    {() => {
      const v = props.values
      return v.multiple
        ? <Field label="Davetliler" help="Bir takımı işaretleyin, adla süzün, bir chip'i kaldırın">
          <TreeSelect nodes={TEAMS} multiple value={$people} onChange={(x: unknown) => { $people = x as string[] }} cascade={v.cascade}
            maxChips={v.maxChips} search={v.search} clearable={v.clearable} size={v.size as "md"} motion={v.motion as "pop"}
            disabled={v.disabled} labels={{ placeholder: "Kişi ya da takım seçin" }} />
        </Field>
        : <Field label="Toplantı sahibi">
          <TreeSelect nodes={TEAMS} value={$one} onChange={(x: unknown) => { $one = x as string | null }} leavesOnly={v.leavesOnly}
            search={v.search} clearable={v.clearable} size={v.size as "md"} disabled={v.disabled} labels={{ placeholder: "Bir kişi seçin" }} />
        </Field>
    }}
    <span class="sc-strip-label">{() => (props.values.multiple ? `Değer: [${$people.join(", ")}]` : `Değer: ${$one ?? "yok"}`)}</span>
  </div>
}

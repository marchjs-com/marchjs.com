// Showcase stage for Cascader: a delivery address. Hover (or use → / ←) to walk country → city → district; İzmir and
// Antalya have no districts in the data: they load lazily (`load`, a short wait with a spinner). Type in the search to
// find a district from anywhere. Every option goes to the component; the strip shows the stored key path.
import { Cascader } from "march/components/entry/cascader"
import { Field } from "march/forms"
import { PLACES } from "./playground.ts"

export const code = `<Field label="Teslimat bölgesi">
  <Cascader options={places} bind:value={$where} load={loadDistricts} />
</Field>`

type V = { changeOnSelect: boolean; expandTrigger: string; search: boolean; separator: string; clearable: boolean; size: string; motion: string; disabled: boolean }
type Place = { value: string; label: string; isLeaf?: boolean }

const LAZY: Record<string, string[]> = { izm: ["Karşıyaka", "Bornova", "Konak", "Urla"], ant: ["Muratpaşa", "Kaş", "Alanya"] }
// a pretend server: 600 ms, then the districts of the city
const loadDistricts = (node: Place): Promise<Place[]> => new Promise((ok) => setTimeout(() =>
  ok((LAZY[node.value] ?? []).map((label) => ({ value: label.toLocaleLowerCase("tr"), label, isLeaf: true }))), 600))

export default function CascaderDemo(props: { values: V }) {
  let $where: string[] = ["tr", "ist", "kadikoy"]
  return <div class="sc-col" sx={{ gap: 2 }} style={{ maxWidth: "26rem" }}>
    {() => {
      const v = props.values
      return <Field label="Teslimat bölgesi" help="Üstüne gelin ya da → ile ilerleyin; aramayla doğrudan bulun">
        <Cascader options={PLACES} value={$where} onChange={(x: string[]) => { $where = x }} load={loadDistricts}
          changeOnSelect={v.changeOnSelect} expandTrigger={v.expandTrigger as "hover"} search={v.search} separator={v.separator}
          clearable={v.clearable} size={v.size as "md"} motion={v.motion as "slide"} disabled={v.disabled}
          labels={{ placeholder: "İl ve ilçe seçin" }} />
      </Field>
    }}
    <span class="sc-strip-label">{() => `Değer: [${$where.map((x) => `"${x}"`).join(", ")}]`}</span>
  </div>
}

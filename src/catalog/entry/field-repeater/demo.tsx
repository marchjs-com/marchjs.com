// Showcase stage for FieldRepeater: the guests of a booking. Each row is a name, an e-mail and a menu choice; add from
// the template, duplicate, remove, reorder by the grip or the arrows. The options set min / max, which row tools show,
// the motion and the locked state; the strip under it is the stored value.
import { FieldRepeater } from "march/components/entry/field-repeater"
import { TextInput, Select } from "march/forms"

export const code = `<FieldRepeater bind:value={$guests} template={() => ({ name: "", email: "", menu: "standart" })} min={1} max={6}
  labels={{ add: "Misafir ekle", row: (n) => \`Misafir \${n}\` }}>
  {(row, set) => [<TextInput value={row().name} onChange={(name) => set({ name })} />, …]}
</FieldRepeater>`

type V = { min: number; max: number; sortable: boolean; duplicable: boolean; removable: boolean; motion: string; disabled: boolean }
type Guest = { name: string; email: string; menu: string }
// unions live outside JSX: the March compiler reads `|` in a JSX expression as a pipe
type Motion = "rise" | "fade" | false

const MENUS = [{ value: "standart", label: "Standart" }, { value: "vegan", label: "Vegan" }, { value: "çocuk", label: "Çocuk menüsü" }]

export default function FieldRepeaterDemo(props: { values: V }) {
  let $guests: Guest[] = [{ name: "Ayşe Yılmaz", email: "ayse@ornek.com", menu: "vegan" }, { name: "Mert Kaya", email: "", menu: "standart" }]
  return <div sx={{ flex: "col", gap: 3 }} style={{ maxWidth: "44rem" }}>
    {() => {
      const v = props.values
      return <FieldRepeater value={$guests} onChange={(x: Guest[]) => { $guests = x }} template={() => ({ name: "", email: "", menu: "standart" })}
        min={v.min} max={v.max || undefined} sortable={v.sortable} duplicable={v.duplicable} removable={v.removable}
        motion={(v.motion === "none" ? false : v.motion) as Motion} disabled={v.disabled}
        labels={{ add: "Misafir ekle", row: (n: number) => `Misafir ${n}`, list: "Misafirler", empty: "Henüz misafir yok", emptyText: "İlk misafiri ekleyin." }}>
        {(row: () => Guest, set: (p: Partial<Guest>) => void) => [
          <TextInput value={row().name} onChange={(name: string) => set({ name })} aria-label="Ad soyad" placeholder="Ad soyad" />,
          <TextInput value={row().email} onChange={(email: string) => set({ email })} aria-label="E-posta" placeholder="E-posta" type="email" />,
          <Select value={row().menu} onChange={(menu: string) => set({ menu })} options={MENUS} aria-label="Menü" />,
        ]}
      </FieldRepeater>
    }}
    <code sx={{ text: "sm" }}>{() => $guests.map((g) => `${g.name || "?"} (${g.menu})`).join(" · ") || "—"}</code>
  </div>
}

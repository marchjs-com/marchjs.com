// Showcase stage for CalcInput: a bill split. Every option goes to the "Tutar" field (type "=249,5*3" or "200+18%"
// and press Enter); under it the stored value and each person's share, worked out from it.
import { CalcInput } from "march/components/entry/calc-input";
import { Field } from "march/forms";
// unions live outside JSX: the March compiler reads `|` in a JSX expression as a pipe
type Maybe<T> = T | null | undefined
type Trigger = "any" | "="
type Preview = false | ((result: Maybe<number>, text: string) => unknown) | undefined
type V = { trigger: string; preview: string; decimals: number; grouping: boolean; suffix: string; min: number; max: number; step: number; motion: boolean; disabled: boolean }

export const code = `<Field label="Tutar"><CalcInput bind:value={$total} suffix="₺" decimals={2} /></Field>   // "=249,5*3" → 748,50
<Field label="Uzunluk (cm)"><CalcInput bind:value={$len} trigger="=" min={0} /></Field>`

export default function CalcInputDemo(props: { values: V }) {
  let $total = 1250
  let $people = 4
  let $last = ""
  const fmt = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 })
  return <div class="sc-stack">
    {() => {
      const v = props.values
      const preview: Preview = v.preview === "hidden" ? false : v.preview === "arrow" ? (r: Maybe<number>) => (r == null ? "…" : `→ ${fmt(r)}`) : undefined
      return <Field label="Tutar" help="Bir hesap yazın: 249,5*3 ya da 200+18% · Enter sonucu tutar, Esc bırakır · ↑ / ↓ adım">
        <CalcInput value={$total} onChange={(x: Maybe<number>) => { $total = x ?? 0 }} trigger={v.trigger as Trigger} preview={preview}
          decimals={v.decimals} grouping={v.grouping} suffix={v.suffix || undefined} min={v.min} max={v.max || undefined} step={v.step}
          motion={v.motion} disabled={v.disabled} onCalc={(r: number, text: string) => { $last = `${text} = ${fmt(r)}` }} />
      </Field>
    }}
    <Field label="Kişi sayısı"><CalcInput value={$people} onChange={(x: Maybe<number>) => { $people = Math.max(1, Math.round(x ?? 1)) }} min={1} max={20} decimals={0} /></Field>
    <p class="m-muted">{() => `Saklanan değer: ${fmt($total)} · kişi başı ${fmt($total / Math.max(1, $people))}`}</p>
    <p class="m-muted">{() => ($last ? `Son hesap: ${$last}` : "Henüz bir hesap yazılmadı")}</p>
  </div>
}

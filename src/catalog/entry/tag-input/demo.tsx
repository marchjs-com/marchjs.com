// Showcase stage for TagInput: a post's topics. Every option goes to the first field; under it the stored value, and a
// second field that takes e-mail addresses (paste a list: it splits on commas, spaces and new lines).
import { TagInput } from "march/components/entry/tag-input";
import { Field } from "march/forms";
import type { ColorToken } from "march/theme";

export const code = `<Field label="Konular"><TagInput bind:value={$topics} suggestions={topics} max={6} counter color="auto" /></Field>
<Field label="Davetliler"><TagInput bind:value={$mails} delimiters={[",", " ", ";", "\\n"]}
  transform={(t) => t.trim().toLowerCase()} validate={(t) => /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(t) || "Geçerli bir e-posta değil"} /></Field>`

type V = { suggestions: string; color: string; max: number; counter: boolean; duplicates: boolean; reorder: boolean; size: string; removeIcon: string; motion: string; validate: string; disabled: boolean; placeholder: string }
// unions live outside JSX: the March compiler reads `|` in a JSX expression as a pipe
type Motion = false | { enter: "rise" | "flip"; exit: "fade" } | undefined
type TagColor = ColorToken | "auto" | undefined

const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export default function TagInputDemo(props: { values: V }) {
  let $topics = ["tasarım", "müzik"]
  let $mails = ["ayse@ornek.com"]
  const rule = (v: V) => (v.validate === "short" ? (t: string) => t.length <= 12 || "En fazla 12 harf"
    : v.validate === "lower" ? (t: string) => t === t.toLocaleLowerCase("tr") || "Yalnız küçük harf" : undefined)
  return <div class="sc-stack">
    {() => {
      const v = props.values
      const motion: Motion = v.motion === "none" ? false : v.motion === "pop" ? undefined : { enter: v.motion as "rise", exit: "fade" }
      return <Field label="Konular" help="Enter ya da virgül ekler · Backspace siler · Alt + ← / → ya da sürükle: sırala">
        <TagInput value={$topics} onChange={(x: string[]) => { $topics = x }} suggestions={v.suggestions || undefined}
          color={(v.color || undefined) as TagColor} max={v.max || undefined} counter={v.counter} duplicates={v.duplicates}
          reorder={v.reorder} size={v.size as "sm"} removeIcon={v.removeIcon === "none" ? false : undefined} motion={motion}
          validate={rule(v)} placeholder={v.placeholder} disabled={v.disabled} />
      </Field>
    }}
    <p class="m-muted">{() => `Değer: [${$topics.map((x) => `"${x}"`).join(", ")}]`}</p>
    <Field label="Davetliler" help="Bir adres listesi yapıştır: virgül, boşluk ve satırlarla bölünür">
      <TagInput value={$mails} onChange={(x: string[]) => { $mails = x }} delimiters={[",", " ", ";", "\n"]} colorOf={() => "info"}
        transform={(t: string) => t.trim().toLowerCase()} validate={(t: string) => MAIL.test(t) || "Geçerli bir e-posta değil"} placeholder="ad@ornek.com" />
    </Field>
  </div>
}

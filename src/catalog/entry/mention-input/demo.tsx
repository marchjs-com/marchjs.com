// Showcase stage for MentionInput: a post composer. `@` asks a "server" for people, `#` filters a topic list; under
// the field the structured value (text + tokens) and the stored markup.
import { MentionInput, mentionMarkup, type MentionValue } from "march/components/entry/mention-input";
import { Field } from "march/forms";
import { triggersFor } from "./playground.ts";

export const code = `<MentionInput bind:value={$post} placeholder="Bir şey yaz…" triggers={[
  { char: "@", search: (q) => api.people(q) },
  { char: "#", items: topics, color: "brand-green" },
]} />
// $post() → { text: "Selam @Ayşe Yılmaz #haber", mentions: [{ trigger: "@", id: 1, label: "Ayşe Yılmaz", start: 6, end: 18 }, …] }`

type V = { triggers: string; tagColor: string; highlight: boolean; suffix: string; motion: boolean; rows: number; autosize: boolean; placeholder: string; disabled: boolean }

export default function MentionInputDemo(props: { values: V }) {
  let $post: MentionValue = { text: "Selam @Ayşe Yılmaz, yarınki #etkinlik için hazır mısın?", mentions: [
    { trigger: "@", id: 1, label: "Ayşe Yılmaz", start: 6, end: 18 },
    { trigger: "#", id: "etkinlik", label: "etkinlik", start: 28, end: 37 },
  ] }
  return <div class="sc-stack">
    {() => {
      const v = props.values
      return <Field label="Gönderi" help="@ ya da # yaz · ↑ / ↓ seç, Enter ekle · Backspace belirteci bütün siler">
        <MentionInput value={$post} onChange={(x: MentionValue) => { $post = x }} triggers={triggersFor(v.triggers, v.tagColor)}
          highlight={v.highlight} suffix={v.suffix} motion={v.motion} rows={v.rows} autosize={v.autosize} placeholder={v.placeholder} disabled={v.disabled} />
      </Field>
    }}
    <p class="m-muted">{() => `Belirteçler: ${$post.mentions.map((m) => `${m.trigger}${m.label} [${m.start}–${m.end}]`).join(" · ") || "—"}`}</p>
    <p class="m-muted">{() => `Saklanan: ${mentionMarkup($post)}`}</p>
  </div>
}

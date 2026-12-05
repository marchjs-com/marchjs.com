// Showcase stage for InlineEdit: a project card whose title, description and budget are edited where they are shown.
// The title takes every option (blur, trigger, buttons, selectOnEdit, editIcon, motion, disabled); "Sunucu hatası"
// makes its onSave reject so the error line and the kept editor can be seen. The budget uses an own editor
// (NumberInput), the description a Textarea (Ctrl + Enter saves).
import { InlineEdit } from "march/components/entry/inline-edit"
import { NumberInput } from "march/forms"

export const code = `<InlineEdit bind:value={$title} label="Proje adı" onSave={(v) => api.rename(v)}
  validate={(v) => (v.trim() ? null : "Ad boş olamaz")} />
<InlineEdit bind:value={$notes} label="Açıklama" editor="textarea" placeholder="Bir açıklama ekleyin" />`

type V = { blur: string; trigger: string; buttons: boolean; selectOnEdit: boolean; editIcon: boolean; fail: boolean; motion: string; disabled: boolean }
// unions live outside JSX: the March compiler reads `|` in a JSX expression as a pipe
type Blur = "save" | "cancel" | "none"
type Trigger = "click" | "dblclick"
type Ctx = { value: () => number; setValue: (v: number) => void; ref: (el: HTMLElement) => void; label: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
const money = (n: number) => n.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 })

export default function InlineEditDemo(props: { values: V }) {
  let $title = "Kapadokya festival sitesi"
  let $notes = "Bilet satışı, program ve gönüllü kayıtları tek sayfada."
  let $budget = 185000
  let $log = ""
  return <div sx={{ flex: "col", gap: 3 }} style={{ maxWidth: "34rem" }}>
    <div sx={{ flex: "col", gap: 2, p: 4 }} style={{ background: "var(--m-surface-2)", borderRadius: "14px" }}>
      {() => {
        const v = props.values
        return <InlineEdit value={$title} onChange={(x: string) => { $title = x }} label="Proje adı"
          blur={v.blur as Blur} trigger={v.trigger as Trigger} buttons={v.buttons} selectOnEdit={v.selectOnEdit}
          editIcon={v.editIcon ? undefined : false} motion={v.motion === "none" ? false : "fade"} disabled={v.disabled}
          validate={(x: string) => (x.trim().length < 3 ? "En az 3 harf yazın" : null)}
          onSave={async (x: string) => { await wait(700); if (v.fail) throw new Error("Sunucuya ulaşılamadı, yeniden deneyin"); $log = `Kaydedildi: “${x}”` }} />
      }}
      <InlineEdit value={$notes} onChange={(x: string) => { $notes = x }} label="Açıklama" editor="textarea" placeholder="Bir açıklama ekleyin" />
      <div sx={{ flex: "row", gap: 2 }} style={{ alignItems: "center" }}>
        <span sx={{ text: "sm", color: "muted" }}>Bütçe</span>
        <InlineEdit value={$budget} onChange={(x: number) => { $budget = x }} label="Bütçe" display={money}
          editor={(ctx: Ctx) => <NumberInput ref={ctx.ref} value={ctx.value()} onChange={(n: number) => ctx.setValue(n)} min={0} step={1000} aria-label={ctx.label} />} />
      </div>
    </div>
    <p sx={{ text: "sm", color: "muted" }}>{() => $log || "Bir alana tıklayın (ya da Tab ile gelip Enter / F2) · Enter kaydeder · Esc vazgeçer"}</p>
  </div>
}

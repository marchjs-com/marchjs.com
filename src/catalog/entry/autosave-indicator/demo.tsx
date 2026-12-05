// Showcase stage for AutosaveIndicator: a note that saves itself with the autosave() helper. Type in the note: the line
// says "Unsaved changes", then "Saving…", then "Saved · just now" (and a minute later "Saved · 1 minute ago"). The
// options change the pause before saving, make the next save fail (Retry), take the network away (the change waits
// as offline and saves when it comes back), and change the look and motion.
import { AutosaveIndicator, autosave } from "march/components/entry/autosave-indicator"
import { Textarea } from "march/forms"

export const code = `const saving = autosave(() => $text, (body) => api.saveNote(id, body), { delay: 800 })
<Textarea bind:value={$text} />
<AutosaveIndicator autosave={saving} />`

type V = { delay: number; fail: boolean; offline: boolean; compact: boolean; announce: boolean; motion: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function AutosaveIndicatorDemo(props: { values: V }) {
  let $text = "Alışveriş: un, maya, zeytinyağı.\nCumartesi: Ayşe'nin doğum günü 🎂"
  let $saves = 0
  // the options as live values the helper reads at save time
  const net = () => !props.values.offline
  return <div sx={{ flex: "col", gap: 2 }} style={{ maxWidth: "34rem" }}>
    {() => {
      const v = props.values
      const saving = autosave(() => $text, async () => { await wait(900); if (v.fail) throw new Error("Sunucu 503 döndürdü"); $saves++ },
        { delay: v.delay, online: net })
      return <div sx={{ flex: "col", gap: 2 }}>
        <div sx={{ flex: "row", gap: 2 }} style={{ alignItems: "center", justifyContent: "space-between" }}>
          <strong>Notlarım</strong>
          <AutosaveIndicator autosave={saving} compact={v.compact} announce={v.announce} motion={v.motion === "none" ? false : "fade"} />
        </div>
        <Textarea value={$text} onChange={(x: string) => { $text = x }} rows={5} aria-label="Not" />
      </div>
    }}
    <p sx={{ text: "sm", color: "muted" }}>{() => `Yazın; ${props.values.delay} ms durunca kaydedilir · başarılı kayıt: ${$saves}`}</p>
  </div>
}

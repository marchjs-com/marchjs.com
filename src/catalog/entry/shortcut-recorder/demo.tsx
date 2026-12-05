// Showcase stage for ShortcutRecorder: a "Klavye kısayolları" settings list. Three commands are registered with the
// command manager (Kaydet Ctrl+S, Yazdır Ctrl+P, Ara Ctrl+F), so recording one of their keys for another row reports
// the conflict. Every option goes to every row; the strip under the list shows the stored values.
import { ShortcutRecorder } from "march/components/entry/shortcut-recorder"
import { command } from "march/managers/command"
import { onCleanup } from "march"

export const code = `<ShortcutRecorder bind:value={$keys} commandId="doc.find" labels={{ label: "Ara" }} />
<ShortcutRecorder bind:value={$palette} conflicts="block" taken={[{ keys: "ctrl+p", label: "Yazdır" }]} portable />`

type V = { requireModifier: boolean; conflicts: string; portable: boolean; recordOnFocus: boolean; clearIcon: boolean; motion: string; disabled: boolean }
// unions live outside JSX: the March compiler reads `|` in a JSX expression as a pipe
type Conflicts = "warn" | "block" | "ignore"

const ROWS = [
  { id: "doc.save", title: "Kaydet", keys: "ctrl+s" },
  { id: "doc.print", title: "Yazdır", keys: "ctrl+p" },
  { id: "doc.find", title: "Ara", keys: "ctrl+f" },
  { id: "app.palette", title: "Komut paleti", keys: "" },
]

export default function ShortcutRecorderDemo(props: { values: V }) {
  // the commands whose shortcuts the recorders check (removed with the demo)
  for (const r of ROWS.slice(0, 3)) { const c = command({ id: r.id, title: r.title, shortcut: r.keys, run: () => {} }); onCleanup(() => c.dispose()) }
  let $keys: Record<string, string> = Object.fromEntries(ROWS.map((r) => [r.id, r.keys]))
  let $note = ""
  return <div sx={{ flex: "col", gap: 3 }} style={{ maxWidth: "36rem" }}>
    {() => {
      const v = props.values
      return <div sx={{ flex: "col", gap: 2 }}>
        {ROWS.map((r) => <div sx={{ flex: "row", gap: 3, p: 2 }} style={{ alignItems: "flex-start", justifyContent: "space-between", borderBlockEnd: "1px solid var(--m-border)" }}>
          <span style={{ paddingTop: "8px", fontWeight: "600" }}>{r.title}</span>
          <ShortcutRecorder value={$keys[r.id] ?? ""} onChange={(k: string) => { $keys = { ...$keys, [r.id]: k } }} commandId={r.id} labels={{ label: `${r.title} kısayolu` }}
            requireModifier={v.requireModifier} conflicts={v.conflicts as Conflicts} portable={v.portable} recordOnFocus={v.recordOnFocus}
            clearIcon={v.clearIcon ? undefined : false} motion={v.motion === "none" ? false : "pop"} disabled={v.disabled}
            onConflict={(k: string, by: string) => { $note = `${r.title} için seçilen tuşları “${by}” kullanıyor` }} />
        </div>)}
      </div>
    }}
    <p sx={{ text: "sm", color: "muted" }}>{() => $note || "Bir alana gelin ve tuşlara basın · Esc vazgeçer · Backspace temizler"}</p>
    <code sx={{ text: "sm" }}>{() => ROWS.map((r) => `${r.id}: ${$keys[r.id] || "—"}`).join(" · ")}</code>
  </div>
}

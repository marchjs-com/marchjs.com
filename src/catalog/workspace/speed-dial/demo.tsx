// Showcase stage for SpeedDial: a notes app on a phone-sized screen with the dial in its corner. Open it, pick an
// action: a note of that kind appears in the list. The options change the direction (up, start, radial…), labels,
// the scrim, hover opening, closing after a pick, size and motion.
import { SpeedDial } from "march/components/workspace/speed-dial"
import { edit, image, mic, calendar, list, trash } from "march/icons"

export const code = `<SpeedDial actions={actions} />`

type V = { direction: string; showLabels: string; scrim: boolean; hover: boolean; closeOnSelect: boolean; size: string; motion: boolean }

export default function SpeedDialDemo(props: { values: V }) {
  let $notes: string[] = ["Market listesi", "Toplantı notları"]
  const add = (kind: string) => { $notes = [`${kind} ${$notes.length + 1}`, ...$notes] }
  const actions = [
    { id: "text", label: "Yazılı not", icon: edit, onSelect: () => add("Not") },
    { id: "photo", label: "Fotoğraf", icon: image, onSelect: () => add("Fotoğraf") },
    { id: "voice", label: "Ses kaydı", icon: mic, onSelect: () => add("Ses kaydı") },
    { id: "todo", label: "Yapılacaklar", icon: list, onSelect: () => add("Liste") },
    { id: "event", label: "Hatırlatıcı", icon: calendar, onSelect: () => add("Hatırlatıcı") },
  ]
  return <div class="sc-col" sx={{ gap: 2 }}>
    <div style={{ position: "relative", maxWidth: "22rem", height: "26rem", border: "1px solid var(--m-border)", borderRadius: "20px", overflow: "hidden", background: "var(--m-surface)" }}>
      <div sx={{ p: 3, flex: "col", gap: 2 }}>
        <strong>Notlarım</strong>
        {() => $notes.map((n) => <div sx={{ p: 2 }} style={{ background: "var(--m-surface-2)", borderRadius: "10px" }}>{n}</div>)}
      </div>
      <div style={{ position: "absolute", insetInlineEnd: "20px", insetBlockEnd: "20px" }}>
        {() => {
          const v = props.values
          return <SpeedDial actions={[...actions, { id: "clear", label: "Hepsini sil", icon: trash, danger: true, onSelect: () => { $notes = [] } }]}
            direction={v.direction as "up"} showLabels={v.showLabels === "hover" ? "hover" : v.showLabels === "on"} scrim={v.scrim} hover={v.hover}
            closeOnSelect={v.closeOnSelect} size={v.size as "lg"} motion={v.motion ? "pop" : false} label="Yeni not" />
        }}
      </div>
    </div>
  </div>
}

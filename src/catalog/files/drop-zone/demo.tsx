// Showcase stage for DropZone: a support ticket's attachments. Drop files, paste a screenshot (Ctrl / ⌘ + V while the
// zone has focus), paste or drop a link or a note, or press Browse. The options change the size, what it accepts, text
// and links, the page-wide veil, Browse and the motion; the list shows what landed.
import { DropZone } from "march/components/files/drop-zone"

export const code = `<DropZone accept="image/*" maxSize={10_000_000} onFiles={upload} onUrl={addLink} page />`

type V = { size: string; accept: string; text: boolean; page: boolean; browse: boolean; motion: boolean }

export default function DropZoneDemo(props: { values: V }) {
  let $got: string[] = []
  const add = (x: string) => { $got = [x, ...$got].slice(0, 5) }
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      return <DropZone size={v.size === "sm" ? "sm" : "md"} accept={v.accept || undefined} maxSize={10_000_000} page={v.page} browse={v.browse} motion={v.motion}
        labels={{ title: v.accept ? "Ekran görüntüsü bırakın" : "Dosya, bağlantı ya da not bırakın" }}
        onFiles={(files: File[]) => files.forEach((f) => add(`📎 ${f.name}`))}
        onText={v.text ? (t: string) => add(`📝 ${t.slice(0, 40)}`) : undefined}
        onUrl={v.text ? (u: string) => add(`🔗 ${u}`) : undefined} />
    }}
    <div sx={{ flex: "col", gap: 1 }} aria-live="polite">
      {() => ($got.length ? $got.map((x) => <span sx={{ text: "sm" }}>{x}</span>) : <span class="sc-strip-label">Henüz ek yok</span>)}
    </div>
  </div>
}

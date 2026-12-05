// Showcase stage for BulkActionBar: a folder of photos. Click a tile (Shift / Ctrl to add) or drag a box on the empty
// space (march/behaviors/lasso): the bar slides in with the count and what to do with the selection. The options change
// where the bar sits, how it comes and goes, the rolling count, "select all", how many actions (the extra ones go to
// the More menu) and whether the lasso is on; the strip says the last action.
import { BulkActionBar } from "march/components/workspace/bulk-action-bar"
import { lasso } from "march/behaviors/lasso"

export const code = `<BulkActionBar count={$sel.length} total={files.length} onSelectAll={selectAll}
  onClear={() => $sel = []} actions={actions} />`

type V = { placement: string; motion: string; roll: boolean; selectAll: boolean; many: boolean; lasso: boolean }
type F = { id: string; name: string; hue: number }

const FILES: F[] = ["Kapadokya", "Galata", "Efes", "Sümela", "Pamukkale", "Ölüdeniz", "Nemrut", "Uzungöl", "Ani", "Assos", "Kaş", "Zeugma"]
  .map((name, i) => ({ id: `f${i}`, name, hue: (i * 47) % 360 }))

// one tile's look: a gradient of its hue; a picked tile is outlined and pressed in
const tile = (f: F, on: boolean) => ({
  height: "6rem", borderRadius: "10px", cursor: "pointer", display: "flex", alignItems: "flex-end", padding: "8px", color: "white", fontWeight: "600",
  background: `linear-gradient(135deg, oklch(70% .13 ${f.hue}), oklch(48% .14 ${(f.hue + 60) % 360}))`,
  outline: on ? PICKED : "none", outlineOffset: "2px", transform: on ? "scale(.96)" : "none", transition: "transform var(--m-dur) var(--m-ease)",
})
const PICKED = "3px solid var(--m-accent, var(--m-primary))"

export default function BulkActionBarDemo(props: { values: V }) {
  let $files: F[] = FILES
  let $sel: string[] = []
  let $last = ""
  const pick = (id: string, e: MouseEvent) => {
    const on = $sel.includes(id)
    $sel = e.shiftKey || e.ctrlKey || e.metaKey ? (on ? $sel.filter((k) => k !== id) : [...$sel, id]) : on && $sel.length === 1 ? [] : [id]
  }
  const run = (what: string) => () => {
    $last = `${$sel.length} fotoğraf: ${what}`
    if (what === "silindi") { $files = $files.filter((f) => !$sel.includes(f.id)); $sel = [] }
  }
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Bir fotoğrafa tıklayın ya da boş yerde sürükleyerek kutu çizin"}</span>
    {() => {
      const v = props.values
      const actions = [
        { id: "share", label: "Paylaş", icon: "lucide:share-2", showLabel: true, priority: 3, onSelect: run("paylaşıldı") },
        { id: "album", label: "Albüme ekle", icon: "lucide:folder-plus", priority: 2, onSelect: run("albüme eklendi") },
        { id: "fav", label: "Favorilere ekle", icon: "lucide:heart", priority: 1, onSelect: run("favorilere eklendi") },
        ...(v.many ? [
          { id: "download", label: "İndir", icon: "lucide:download", onSelect: run("indirildi") },
          { id: "rotate", label: "Döndür", icon: "lucide:rotate-cw", onSelect: run("döndürüldü") },
          { id: "tag", label: "Etiketle", icon: "lucide:tag", onSelect: run("etiketlendi") },
          { id: "print", label: "Yazdır", icon: "lucide:printer", onSelect: run("yazdırıldı") },
        ] : []),
        { id: "delete", label: "Sil", icon: "lucide:trash-2", danger: true, priority: 4, onSelect: run("silindi") },
      ]
      const bar = <BulkActionBar count={() => $sel.length} total={() => $files.length} actions={actions}
        onSelectAll={v.selectAll ? () => { $sel = $files.map((f) => f.id) } : undefined}
        onClear={() => { $sel = [] }} placement={v.placement as "floating"} roll={v.roll} motion={v.motion as "slide"} />
      return <div sx={{ flex: "col", gap: 2 }} style={{ position: "relative", height: "22rem", overflow: "auto", borderRadius: "12px", background: "var(--m-surface-2)" }}>
        {v.placement === "inline" ? bar : null}
        <div tabindex="0" aria-label="Fotoğraflar" sx={{ p: 3, gap: 2 }}
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(7rem, 1fr))", flex: "1 0 auto" }}
          use:lasso={v.lasso ? { selected: () => $sel, onChange: (k: string[]) => { $sel = k } } : undefined}>
          {() => $files.map((f) => <div data-key={f.id} role="checkbox" tabindex="0" aria-checked={() => String($sel.includes(f.id))} aria-label={f.name}
            on:click={(e: MouseEvent) => pick(f.id, e)}
            on:keydown={(e: KeyboardEvent) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); $sel = $sel.includes(f.id) ? $sel.filter((k) => k !== f.id) : [...$sel, f.id] } }}
            style={() => tile(f, $sel.includes(f.id))}>{f.name}</div>)}
        </div>
        {v.placement === "inline" ? null : bar}
      </div>
    }}
  </div>
}

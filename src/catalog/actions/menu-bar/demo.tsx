// Showcase stage for MenuBar: an application menu bar built from the Options' menus (playground.ts), each entry given
// what it does: a command writes its name under the bar, a check entry follows a signal. Size, panel motion, Alt +
// letter and the submenu delay follow the options live.
import { MenuBar, type MenuBarItem, type MenuBarMenu } from "march/components/actions/menu-bar";
import { Badge } from "march/components/data/badge";

export const code = `<MenuBar label="Menü çubuğu" menus={[
  { label: "Dosya", items: [{ label: "Yeni", shortcut: "mod+n", onSelect: create }, "-",
    { label: "Dışa aktar", items: [{ label: "PNG", onSelect: () => save("png") }] }] },   // alt menü
  { label: "Görünüm", items: [{ label: "Cetveller", checked: () => $rulers, onSelect: () => { $rulers = !$rulers } }] },
]} />`

type Entry = { label: string; items?: readonly unknown[]; checked?: boolean }

export default function MenuBarDemo(props: { values: { menus: readonly unknown[]; label: string; size: string; motion: string; mnemonics: boolean; hoverDelay: number } }) {
  let $last = "—"
  let $checks = new Set<string>()
  // a check entry starts as the Options say (once per label; later the user's clicks decide)
  const seen = new Set<string>()
  // the Options' plain entries, each given what it does (a submenu keeps its own entries, made live the same way)
  const live = (items: readonly unknown[]): MenuBarItem[] => items.map((x): MenuBarItem => {
    if (x === "-") return "-"
    const it = x as Entry
    if (it.items) return { label: it.label, items: live(it.items) }
    if (it.checked === undefined) return { ...(it as object), label: it.label, onSelect: () => { $last = it.label } } as MenuBarItem
    if (!seen.has(it.label)) { seen.add(it.label); if (it.checked) queueMicrotask(() => { $checks = new Set([...$checks, it.label]) }) }
    return { ...(it as object), label: it.label, checked: () => $checks.has(it.label), onSelect: () => {
      const n = new Set($checks); if (n.has(it.label)) n.delete(it.label); else n.add(it.label); $checks = n; $last = it.label
    } } as MenuBarItem
  })
  const menus = (): MenuBarMenu[] => (props.values.menus as readonly Entry[]).map((m) => ({ label: m.label, items: live(m.items ?? []) }))
  return <div sx={{ flex: "col", gap: 4 }} style={{ minHeight: "14rem" }}>
    <MenuBar
      menus={menus}
      label={props.values.label}
      size={props.values.size as "sm" | "md"}
      motion={props.values.motion as "scale" | "fade" | "rise" | "none"}
      mnemonics={props.values.mnemonics}
      hoverDelay={props.values.hoverDelay} />
    <div sx={{ flex: ["row", "wrap"], gap: 2 }}>
      <Badge>{`son komut: ${$last}`}</Badge>
      {[...$checks].map((k) => <Badge tone="primary">{`açık: ${k}`}</Badge>)}
    </div>
  </div>
}

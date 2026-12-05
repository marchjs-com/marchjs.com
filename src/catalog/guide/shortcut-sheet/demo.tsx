// Showcase stage for ShortcutSheet: a mail app's shortcuts. The stage binds its own shortcuts in the HotkeyManager
// (they go away with the stage) and lists them, or lists a list of its own (the "source" option). Press ? (or Ctrl+/,
// ⌘/ on a Mac; F1 with the other option) anywhere outside a field, or the button, to open the sheet; type "ctrl" or
// "arşiv" in its search. Every option is read: the look (dialog / inline), search, column width, dimmed rows, the hint
// line, the opening key and the motion.
import { ShortcutSheet } from "march/components/guide/shortcut-sheet"
import { Button } from "march/components/actions/button"
import { hotkeys } from "march/managers/hotkey"

export const code = `hotkeys.bind("mod+k", search, { description: "Ara", group: "Genel" })
<ShortcutSheet />                                   // ? açar
<ShortcutSheet bind:open={$help} shortcuts={list} />
<ShortcutSheet inline sources={["commands"]} />`

type V = { inline: boolean; source: string; search: boolean; columnWidth: number; showInactive: boolean; hint: boolean; openKey: string; motion: string }

// the stage's own list (source "data"): one dimmed row shows what "not available here" looks like
const LIST = [
  { keys: "c", description: "Yeni ileti", group: "İletiler" },
  { keys: "r", description: "Yanıtla", group: "İletiler" },
  { keys: ["e", "y"], description: "Arşivle", group: "İletiler" },
  { keys: "mod+enter", description: "Gönder", group: "Yazarken" },
  { keys: "mod+shift+c", description: "Bilgi ekle", group: "Yazarken", active: false },
  { keys: "g i", description: "Gelen kutusu", group: "Gezinme" },
  { keys: "g s", description: "Yıldızlılar", group: "Gezinme" },
  { keys: "mod+k", description: "Ara", group: "Genel" },
]

export default function ShortcutSheetDemo(props: { values: V }) {
  let $open = false
  let $last = ""
  // the stage's hotkeys (source "hotkeys"): bound while the stage is on screen; each one says what it did
  const did = (what: string) => () => { $last = what }
  hotkeys.bind("c", did("Yeni ileti"), { description: "Yeni ileti", group: "İletiler" })
  hotkeys.bind("e", did("Arşivlendi"), { description: "Arşivle", group: "İletiler" })
  hotkeys.bind("g i", did("Gelen kutusu"), { description: "Gelen kutusu", group: "Gezinme" })
  hotkeys.bind("g s", did("Yıldızlılar"), { description: "Yıldızlılar", group: "Gezinme" })
  hotkeys.bind("mod+k", did("Arama"), { description: "Ara", group: "Genel" })
  return <div class="sc-stage">
    <span class="sc-strip-label" aria-live="polite">{() => ($last ? `Son kısayol: ${$last}` : "Bir alana yazmıyorken ? tuşuna basın ya da düğmeyi kullanın")}</span>
    {() => {
      const v = props.values
      const sheet = <ShortcutSheet inline={v.inline} open={() => $open} setOpen={(o: boolean) => { $open = o }}
        shortcuts={v.source === "data" ? LIST : undefined} sources={v.source === "data" ? [] : ["hotkeys"]}
        search={v.search} columnWidth={v.columnWidth} showInactive={v.showInactive} hint={v.hint}
        openKeys={v.openKey === "f1" ? "f1" : undefined} groupOrder={["İletiler", "Yazarken", "Gezinme"]}
        motion={v.motion === "off" ? false : "stagger"} dialogMotion={v.motion === "off" ? "none" : undefined} />
      return v.inline ? sheet : <div class="sc-row sc-row-center">
        <Button variant="primary" icon="lucide:keyboard" on:click={() => { $open = true }}>Kısayolları göster</Button>
        {sheet}
      </div>
    }}
  </div>
}

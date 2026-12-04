// Showcase stage for ContextMenu: right-click, hold a finger on (touch) or Shift+F10 a card. Code is shown in the Code tab.
import { ContextMenu } from "march/components/overlays/context-menu";
import { Button } from "march/components/actions/button";
import { Badge } from "march/components/data/badge";
import { setHapticDriver } from "march/behaviors/haptic";
import { onCleanup } from "march";
import { itemsOf, FILES } from "./playground.ts";

export const code = `<ContextMenu items={(target) => [
  { label: "Kopyala", shortcut: "mod+c", onSelect: () => copy(target) },
  "-",
  { label: "Sil", danger: true, onSelect: () => remove(target) },
]}>{cards}</ContextMenu>
<ContextMenu items={actionsFor} longPress={400} preview=".photo" haptic="heavy">{photos}</ContextMenu>   // dokunma: basılı tut`

type Values = { danger: boolean; shortcuts: boolean; label: string; cardsOnly: boolean; area: string; longPress: string; preview: boolean; haptic: boolean }

export default function ContextMenuDemo(props: { values: Values }) {
  let $last = "Bir karta sağ tıklayın, dokunmatik ekranda basılı tutun ya da odaklayıp Shift+F10'a basın."
  let $buzz = ""
  // the card shows each haptic (a phone also vibrates): a driver that draws it, then plays it
  setHapticDriver((kind, pattern) => { $buzz = kind; setTimeout(() => { $buzz = "" }, 900); try { navigator.vibrate?.(typeof pattern === "number" ? pattern : [...pattern]) } catch { /* no vibration */ } })
  onCleanup(() => setHapticDriver(null))
  const holdSays = () => (props.values.longPress === "off" ? "Basılı tutma kapalı (sağ tık, Shift+F10)" : `Basılı tutma: ${props.values.longPress === "300" ? "0,3" : "0,5"} sn · ${props.values.preview ? "kart karartılmış sayfanın üstüne kalkar" : "önizleme yok"} · titreşim ${props.values.haptic ? "açık" : "kapalı"}`)
  let $cards = [...FILES]
  const items = (target: Element) => itemsOf({ shortcuts: props.values.shortcuts, danger: props.values.danger }, (what) => {
    $last = what
    if (what.startsWith("Silindi: ")) { const name = what.slice(9); $cards = $cards.filter((c) => c !== name) }
  })(target)
  return <div class="sc-flow-stack">
    <div class="sc-row"><span class="sc-strip-label">{holdSays}</span>{() => $buzz && <Badge m:color="brand-purple" aria-hidden="true">{`titreşim: ${$buzz}`}</Badge>}</div>
    {() => {
      // the hold time, preview and haptic are read when the menu is made: it is made again when one changes
      const lp = props.values.longPress, preview = props.values.preview, haptic = props.values.haptic
      return <ContextMenu items={items} label={() => props.values.label} when={(t: Element) => !props.values.cardsOnly || !!t.closest("[data-card]")}
        longPress={lp === "off" ? false : Number(lp)} preview={preview ? "[data-card], p" : false} haptic={haptic}>
        {() => (props.values.area === "text"
          ? <p tabindex="0">Bu paragrafa sağ tıklayın, basılı tutun ya da odaklayıp Shift+F10'a basın.</p>
          : <div class="sc-row">{() => $cards.map((c, i) => <Button data-card={c} data-audit-try={i === 0 ? "contextmenu" : undefined}>{c}</Button>)}</div>)}
      </ContextMenu>
    }}
    <p class="sc-flow-muted" role="status">{() => $last}</p>
  </div>
}

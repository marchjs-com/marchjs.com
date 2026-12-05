// Showcase stage for MorphIcon: press the buttons and watch each icon turn into its pair instead of swapping:
// menu ↔ close, play ↔ pause, plus ↔ check, arrows, chevrons. The options pick the pair on the big button, the size and
// the motion (a spring, slow, off).
import { MorphIcon } from "march/components/animation/morph-icon"
import { IconButton, Button } from "march/ui"

export const code = `<IconButton label={$open ? "Menüyü kapat" : "Menüyü aç"} icon={<MorphIcon name={$open ? "close" : "menu"} />} />`

type V = { pair: string; size: number; motion: string }

const PAIRS: Record<string, [string, string, string, string]> = {
  menu: ["menu", "close", "Menüyü aç", "Menüyü kapat"], play: ["play", "pause", "Oynat", "Duraklat"], plus: ["plus", "check", "Listeye ekle", "Eklendi"],
  arrow: ["arrowLeft", "arrowRight", "Geri", "İleri"], chevron: ["chevronDown", "chevronUp", "Aç", "Kapat"], stop: ["play", "stop", "Kayda başla", "Kaydı durdur"],
}

export default function MorphIconDemo(props: { values: V }) {
  let $on = false
  return <div class="sc-col" sx={{ gap: 3 }} style={{ alignItems: "center" }}>
    {() => {
      const v = props.values
      const [a, b, la, lb] = PAIRS[v.pair] ?? PAIRS.menu
      const motion = v.motion === "off" ? false : v.motion === "slow" ? { duration: 1200, easing: "in-out" } : true
      return <div sx={{ flex: "row", gap: 3 }} style={{ alignItems: "center" }}>
        <IconButton size="lg" variant="secondary" label={() => ($on ? lb : la)} pressed={() => $on} on:click={() => { $on = !$on }}
          icon={<MorphIcon name={() => ($on ? b : a)} size={v.size} motion={motion} />} />
        <Button on:click={() => { $on = !$on }}><MorphIcon name={() => ($on ? b : a)} motion={motion} /> {() => ($on ? lb : la)}</Button>
      </div>
    }}
  </div>
}

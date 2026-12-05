// Showcase stage for TransferList: plan a road trip. Pick cities on the left (check them, press Enter or double click),
// send them to the route on the right, then drag the route into order (or Alt + ↑ / ↓). Mardin is closed this season
// (a disabled item). The strip under it reads the route in order; every option goes to the component.
import { TransferList } from "march/components/entry/transfer-list"
import { CITIES } from "./playground.ts"

export const code = `<TransferList items={cities} bind:value={$route} max={5}
  labels={{ available: "Şehirler", chosen: "Rota" }} />`

type V = { max: number; search: boolean; moveAll: boolean; reorder: boolean; size: string; motion: string; disabled: boolean }

const HINTS: Record<string, string> = { İstanbul: "Marmara", Ankara: "İç Anadolu", İzmir: "Ege", Bursa: "Marmara", Antalya: "Akdeniz", Konya: "İç Anadolu",
  Trabzon: "Karadeniz", Eskişehir: "İç Anadolu", Gaziantep: "Güneydoğu", Mardin: "Bu sezon kapalı" }
const ITEMS = CITIES.map((c) => ({ ...c, hint: HINTS[c.label] }))

export default function TransferListDemo(props: { values: V }) {
  let $route: string[] = ["c2", "c4"]
  const names = () => $route.map((k) => ITEMS.find((c) => c.key === k)?.label ?? k)
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      return <TransferList items={ITEMS} value={$route} onChange={(x: string[]) => { $route = x }}
        max={v.max || undefined} search={v.search} moveAll={v.moveAll} reorder={v.reorder} size={v.size as "md"}
        motion={v.motion as "glide"} disabled={v.disabled} height={260}
        labels={{ available: "Şehirler", chosen: "Rota" }} />
    }}
    <span class="sc-strip-label" aria-live="polite">{() => ($route.length ? `Rota: ${names().join(" → ")}` : "Rota boş: soldan şehir seçin")}</span>
  </div>
}

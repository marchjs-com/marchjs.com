// Showcase stage for TrRegionPicker: a HADİ event's venue form. Every option reaches the picker; "Rastgele bir şehir"
// jumps to another province so the district level visibly enables and enters again; the card under it reads the value.
import { TrRegionPicker, plateOf, plateText, type TrRegion } from "march/components/location/tr-region-picker";
import { Button } from "march/components/actions/button";
import { Badge } from "march/components/data/badge";
import { refresh } from "march/icons";
import type { Values } from "./playground.ts";

export const code = `<TrRegionPicker bind:value={$yer} levels={3} required
  loadNeighbourhoods={(il, ilce) => api.mahalleler(il, ilce)} />`

// self-made neighbourhood lists (a real app asks its own service)
const MAHALLE: Record<string, string[]> = {
  "İzmir/Konak": ["Alsancak", "Kahramanlar", "Güzelyalı", "Göztepe", "Basmane", "Kemeraltı"],
  "İzmir/Karşıyaka": ["Bostanlı", "Mavişehir", "Alaybey", "Bahariye", "Donanmacı"],
  "İstanbul/Kadıköy": ["Moda", "Caferağa", "Fenerbahçe", "Göztepe", "Koşuyolu", "Acıbadem"],
  "İstanbul/Beşiktaş": ["Bebek", "Arnavutköy", "Levent", "Ortaköy", "Sinanpaşa", "Etiler"],
  "Ankara/Çankaya": ["Kızılay", "Bahçelievler", "Ayrancı", "Kavaklıdere", "Çayyolu", "Gaziosmanpaşa"],
}
const neighbourhoods = (il: string, ilce: string) =>
  new Promise<string[]>((r) => setTimeout(() => r(MAHALLE[`${il}/${ilce}`] ?? ["Merkez", "Cumhuriyet", "Atatürk", "Yeni", "Hürriyet"]), 260))
const JUMPS: TrRegion[] = [
  { il: "İzmir", ilce: null, mahalle: null }, { il: "İstanbul", ilce: null, mahalle: null }, { il: "Ankara", ilce: null, mahalle: null },
]

export default function TrRegionPickerDemo(props: { values: Values }) {
  let $yer: TrRegion = { il: "İzmir", ilce: "Konak", mahalle: "Alsancak" }
  let $jump = 0
  return <div class="sc-col">
    <div class="sc-row">
      <strong>Etkinlik yeri · Gün batımı konseri</strong>
      <Button size="sm" icon={refresh} on:click={() => { $jump = ($jump + 1) % JUMPS.length; $yer = JUMPS[$jump]! }}>Rastgele bir şehir</Button>
    </div>
    {() => {
      const v = props.values
      return <TrRegionPicker value={$yer} onChange={(r: TrRegion) => { $yer = r }}
        levels={v.levels as 2 | 3} layout={v.layout as "row"} reveal={v.reveal} showPlate={v.showPlate}
        required={v.required} disabled={v.disabled} motion={v.motion === "none" ? false : v.motion as "rise"}
        placeholders={{ il: v.placeholder }} loadNeighbourhoods={neighbourhoods} aria-label="Etkinlik yeri" />
    }}
    <div class="sc-row">
      {() => $yer.il ? <Badge color="brand-blue">{plateText(plateOf($yer.il) ?? 0)}</Badge> : null}
      <span class="m-muted">{() => [$yer.il, $yer.ilce, props.values.levels === 3 ? $yer.mahalle : null].filter(Boolean).join(" › ") || "Henüz seçilmedi"}</span>
    </div>
  </div>
}

// Showcase stage for AddressAutocomplete: where does the HADİ meetup happen? A local fake service searches a self-made
// list of Turkish places (with a latency you set), aborts stale requests and answers; the card below shows the pick.
import { AddressAutocomplete, type AddressSuggestion } from "march/components/location/address-autocomplete";
import { Button } from "march/components/actions/button";
import { sparkles } from "march/icons";
import type { Values } from "./playground.ts";

export const code = `<AddressAutocomplete bind:value={$mekan} search={(q, { signal }) => geo.ara(q, { signal })}
  onPick={(s) => harita.git(s.lng, s.lat)} />`

const PLACES: AddressSuggestion[] = [
  { id: 1, title: "Kordon Boyu", subtitle: "Alsancak, Konak, İzmir", lat: 38.4378, lng: 27.1428 },
  { id: 2, title: "Kültürpark Açıkhava Tiyatrosu", subtitle: "Konak, İzmir", lat: 38.4295, lng: 27.1452 },
  { id: 3, title: "Bostanlı İskelesi", subtitle: "Karşıyaka, İzmir", lat: 38.4554, lng: 27.0975 },
  { id: 4, title: "Kemeraltı Çarşısı", subtitle: "Konak, İzmir", lat: 38.4189, lng: 27.1307 },
  { id: 5, title: "Moda Sahili", subtitle: "Kadıköy, İstanbul", lat: 40.9819, lng: 29.0247 },
  { id: 6, title: "Kadıköy İskelesi", subtitle: "Kadıköy, İstanbul", lat: 40.9917, lng: 29.0230 },
  { id: 7, title: "Bebek Parkı", subtitle: "Beşiktaş, İstanbul", lat: 41.0768, lng: 29.0436 },
  { id: 8, title: "Galata Kulesi", subtitle: "Beyoğlu, İstanbul", lat: 41.0256, lng: 28.9742 },
  { id: 9, title: "İstiklal Caddesi", subtitle: "Beyoğlu, İstanbul", lat: 41.0335, lng: 28.9779 },
  { id: 10, title: "Kızılay Meydanı", subtitle: "Çankaya, Ankara", lat: 39.9208, lng: 32.8541 },
  { id: 11, title: "Gençlik Parkı", subtitle: "Altındağ, Ankara", lat: 39.9372, lng: 32.8495 },
  { id: 12, title: "Tunalı Hilmi Caddesi", subtitle: "Çankaya, Ankara", lat: 39.9036, lng: 32.8610 },
  { id: 13, title: "Kaleiçi", subtitle: "Muratpaşa, Antalya", lat: 36.8841, lng: 30.7056 },
  { id: 14, title: "Uzungöl", subtitle: "Çaykara, Trabzon", lat: 40.6195, lng: 40.2944 },
  { id: 15, title: "Göreme Açık Hava Müzesi", subtitle: "Nevşehir", lat: 38.6400, lng: 34.8450 },
]
const fold = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i")
const TRY = ["kordon", "kadı", "galata", "kızılay", "uzun"]

export default function AddressAutocompleteDemo(props: { values: Values }) {
  let $mekan = null as AddressSuggestion | null
  let $asked = 0
  let $aborted = 0
  let $try = 0
  const search = (q: string, { signal }: { signal: AbortSignal }) => new Promise<AddressSuggestion[]>((resolve, reject) => {
    $asked++
    const f = fold(q)
    const id = setTimeout(() => resolve(PLACES.filter((p) => fold(`${p.title} ${p.subtitle}`).includes(f))), props.values.latency)
    signal.addEventListener("abort", () => { clearTimeout(id); $aborted++; reject(new DOMException("aborted", "AbortError")) })
  })
  return <div class="sc-col">
    <div class="sc-row">
      <strong>Buluşma noktası · HADİ yürüyüş</strong>
      <Button size="sm" icon={sparkles} on:click={() => { $try = ($try + 1) % TRY.length; const i = document.querySelector<HTMLInputElement>(".sc-addr input"); if (i) { i.focus(); i.value = TRY[$try]!; i.dispatchEvent(new Event("input", { bubbles: true })) } }}>Bir yer dene</Button>
    </div>
    {() => {
      const v = props.values
      return <AddressAutocomplete class="sc-addr" value={$mekan} onChange={(s: AddressSuggestion | null) => { $mekan = s }} search={search}
        debounce={v.debounce} minChars={v.minChars} limit={v.limit} recent={v.recent} highlight={v.highlight} icon={v.icon ? undefined : false}
        disabled={v.disabled} motion={v.motion === "none" ? false : v.motion as "rise"} placeholder={v.placeholder} aria-label="Buluşma noktası" />
    }}
    <span class="m-muted">{() => $mekan ? `${$mekan.title} — ${$mekan.subtitle} · ${$mekan.lat?.toFixed(3)}, ${$mekan.lng?.toFixed(3)}` : "Henüz seçilmedi"}</span>
    <span class="m-muted">{() => `Servis: ${$asked} istek, ${$aborted} iptal`}</span>
  </div>
}

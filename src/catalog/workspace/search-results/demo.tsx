// Showcase stage for SearchResults: a small help-centre search. Type "fatura", "iade" or a misspelling ("faturra"):
// results mark the words, "Bunu mu demek istediniz" fixes the spelling, the tabs filter by type and the star saves the
// search. The options change tabs, groups, saved searches, marking, the simulated wait, the field and motion.
import { SearchResults, type SearchResult } from "march/components/workspace/search-results"
import { fileText, user, message, creditCard } from "march/icons"

export const code = `<SearchResults bind:query={$q} onSearch={run} results={$hits} loading={$busy} vocabulary={words} />`

type V = { types: boolean; grouped: boolean; saved: boolean; highlight: boolean; wait: number; searchBox: boolean; motion: boolean }

const DOCS: SearchResult[] = [
  { id: "1", title: "Faturamı nasıl indiririm?", snippet: "Hesabım › Faturalar sayfasından her ayın faturasını PDF olarak indirebilirsiniz.", type: "doc", group: "Ödeme", icon: fileText, meta: "2 dk okuma" },
  { id: "2", title: "İade süreci", snippet: "Ürünü teslimden sonraki 14 gün içinde iade edebilirsiniz; iade kargosu ücretsizdir.", type: "doc", group: "Sipariş", icon: fileText, meta: "3 dk okuma" },
  { id: "3", title: "Kart bilgilerini güncelleme", snippet: "Ödeme yöntemleri bölümünden yeni kart ekleyin; eski kartı silebilirsiniz.", type: "doc", group: "Ödeme", icon: creditCard },
  { id: "4", title: "Fatura adresi yanlış görünüyor", snippet: "Topluluk sorusu: fatura adresini sipariş verildikten sonra değiştirebilir miyim?", type: "thread", group: "Topluluk", icon: message, meta: "12 yanıt" },
  { id: "5", title: "Ayşe Demir — Faturalama ekibi", snippet: "Kurumsal fatura ve vergi soruları için ulaşabilirsiniz.", type: "person", group: "Kişiler", icon: user },
  { id: "6", title: "Kargom nerede?", snippet: "Sipariş takip numarasıyla kargonuzun nerede olduğunu görebilirsiniz.", type: "doc", group: "Sipariş", icon: fileText },
  { id: "7", title: "İade param ne zaman yatar?", snippet: "Topluluk sorusu: iade onayından sonra ücret kaç günde karta yansır?", type: "thread", group: "Topluluk", icon: message, meta: "4 yanıt" },
]
const WORDS = [...new Set(DOCS.flatMap((d) => d.title.toLocaleLowerCase("tr").split(/[^\p{L}]+/u)).filter((w) => w.length > 2))]
const fold = (s: string) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/\p{M}/gu, "").replace(/ı/g, "i")

export default function SearchResultsDemo(props: { values: V }) {
  let $q = "fatura"
  let $hits: SearchResult[] = []
  let $busy = false
  let $took = 0
  let $saved: string[] = ["iade"]
  let timer: ReturnType<typeof setTimeout> | undefined
  const run = (q: string) => {
    clearTimeout(timer)
    const words = fold(q).split(/\s+/).filter(Boolean)
    const t0 = performance.now()
    $busy = props.values.wait > 0
    timer = setTimeout(() => {
      $hits = words.length ? DOCS.filter((d) => words.every((w) => fold(`${d.title} ${d.snippet}`).includes(w))) : []
      $took = performance.now() - t0
      $busy = false
    }, props.values.wait)
  }
  run($q)
  return <div class="sc-col" sx={{ gap: 2 }} style={{ maxWidth: "40rem" }}>
    {() => {
      const v = props.values
      return <SearchResults query={$q} setQuery={(q) => { $q = q }} onSearch={run} results={$hits} loading={$busy} took={$took}
        vocabulary={WORDS} grouped={v.grouped} highlight={v.highlight} searchBox={v.searchBox} motion={v.motion}
        types={v.types ? [{ value: "doc", label: "Makaleler", count: $hits.filter((h) => h.type === "doc").length }, { value: "thread", label: "Topluluk", count: $hits.filter((h) => h.type === "thread").length }, { value: "person", label: "Kişiler", count: $hits.filter((h) => h.type === "person").length }] : undefined}
        saved={v.saved ? $saved : undefined} onSave={v.saved ? (s) => { $saved = [...$saved, s] } : undefined}
        onRemoveSaved={(s) => { $saved = $saved.filter((x) => x !== s) }}
        tips={<p>Daha az kelimeyle ya da farklı bir yazımla deneyin: "kargo", "kart".</p>} />
    }}
  </div>
}

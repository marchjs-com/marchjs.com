// Showcase stage for RelativeTime: the HADİ community's activity feed. Every timestamp keeps itself true on one
// shared clock; "Zamanı ileri sar" moves the feed's clock (the `now` prop) so you can watch the numbers roll, units
// change ("59 dakika önce" → "1 saat önce") and old items turn into dates. Hover a time for the full date. The options
// change numeric, the word length, the date threshold, the hint (read once: the feed is drawn again when it changes),
// the smallest unit, the motion and the language.
import { RelativeTime } from "march/components/time/relative-time"
import { Button } from "march/components/actions/button"
import { untrack } from "march"

export const code = `<RelativeTime date={post.createdAt} />
// numeric="always" format="short" absoluteAfter={7 * 86400000} tip="tooltip" now={() => serverNow()}`

type V = { numeric: string; format: string; absolute: string; tip: string; minUnit: string; motion: boolean; locale: string }

const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR
const FEED: { who: string; what: string; ago: number }[] = [
  { who: "Elif", what: "Kordon koşusu fotoğraflarını paylaştı", ago: 20 * 1000 },
  { who: "Mert", what: "yeni bir tarif ekledi: Boyoz", ago: 7 * MIN },
  { who: "Zeynep", what: "etkinliğe katılacağını söyledi", ago: 58 * MIN },
  { who: "Can", what: "kulübe katıldı", ago: 26 * HOUR },
  { who: "Ayşe", what: "ilk 10 km'sini tamamladı", ago: 9 * DAY },
  { who: "HADİ", what: "yaz buluşmasını duyurdu", ago: 45 * DAY },
]

export default function RelativeTimeDemo(props: { values: V }) {
  const start = Date.now()
  let $shift = 0
  const now = () => start + $shift
  const after = () => (props.values.absolute === "never" ? false : Number(props.values.absolute) * DAY)
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row" sx={{ gap: 2 }}>
      <Button size="sm" on:click={() => { $shift += MIN }}>Zamanı ileri sar: +1 dk</Button>
      <Button size="sm" variant="secondary" on:click={() => { $shift += HOUR }}>+1 saat</Button>
      <Button size="sm" variant="secondary" on:click={() => { $shift += DAY }}>+1 gün</Button>
      <Button size="sm" variant="ghost" on:click={() => { $shift = 0 }}>Şimdiye dön</Button>
    </div>
    <ul sx={{ flex: "col", gap: 2, p: 0, m: 0 }} style={{ listStyle: "none" }}>
      {() => { props.values.tip; return untrack(() => FEED.map((it) => <li sx={{ flex: "row", gap: 2 }} style={{ justifyContent: "space-between", alignItems: "baseline", borderBottom: "1px solid var(--m-border)", paddingBottom: "8px" }}>
        <span><b>{it.who}</b> {it.what}</span>
        <span class="m-muted" sx={{ text: "sm" }}>
          <RelativeTime date={start - it.ago} now={now} numeric={() => props.values.numeric as "auto"} format={() => props.values.format as "long"}
            absoluteAfter={after} tip={props.values.tip === "none" ? false : (props.values.tip as "title")}
            minUnit={props.values.minUnit as "second"} motion={() => props.values.motion} locale={() => props.values.locale} />
        </span>
      </li>)) }}
    </ul>
  </div>
}

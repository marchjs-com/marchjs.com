// Showcase stage for MonthPicker: the HADİ shop's statement page. Pick the billing month (or, in the year view, the
// tax year); closed months cannot be picked, the strip says what the statement covers. Every option of the panel
// reaches the picker: the view, inline or field, the names in the grid, the min / max range, the closed months, the
// language and how the grid moves when the year changes.
import { MonthPicker } from "march/components/time/month-picker"

export const code = `let $month = "2026-06"
<MonthPicker bind:value={$month} min="2025-01" max="2027-12" />`

type V = { view: string; inline: boolean; monthFormat: string; limits: boolean; closed: boolean; locale: string; motion: string }

// months whose books are closed (the demo's own data)
const CLOSED = new Set(["2026-01", "2026-02", "2026-04"])
const TOTALS: Record<string, number> = { "2026-03": 18, "2026-05": 23, "2026-06": 31, "2026-07": 12 }

export default function MonthPickerDemo(props: { values: V }) {
  let $month: string | null = "2026-06"
  let $year: string | null = "2026"
  const label = (v: string) => new Intl.DateTimeFormat(props.values.locale, v.length > 4 ? { month: "long", year: "numeric" } : { year: "numeric" })
    .format(new Date(Number(v.slice(0, 4)), v.length > 4 ? Number(v.slice(5)) - 1 : 0, 1))
  return <div class="sc-col" sx={{ gap: 3 }}>
    {() => {
      // the picker is drawn again when an option changes (view and inline are read once, at creation)
      const v = props.values
      const years = v.view === "year"
      return <div class="sc-row" sx={{ gap: 3 }} style={{ alignItems: "flex-start", flexWrap: "wrap" }}>
        <MonthPicker view={years ? "year" : "month"} inline={v.inline} locale={v.locale}
          value={years ? $year : $month} onChange={(x: string | null) => { if (years) $year = x; else $month = x }}
          monthFormat={v.monthFormat as "short"} min={v.limits ? "2025-01" : undefined} max={v.limits ? "2027-12" : undefined}
          isDisabled={v.closed && !years ? (m: string) => CLOSED.has(m) : undefined}
          motion={v.motion === "off" ? false : (v.motion as "slide")}
          labels={{ choose: years ? "Vergi yılı seçin" : "Ekstre ayı seçin" }} aria-label={years ? "Vergi yılı" : "Ekstre ayı"} />
      </div>
    }}
    <p class="m-muted" role="status">{() => {
      const years = props.values.view === "year"
      const v = years ? $year : $month
      if (!v) return "Henüz bir dönem seçilmedi."
      return years ? `${label(v)} vergi yılı: 12 ekstre hazır.` : `${label(v)} ekstresi: ${TOTALS[v] ?? 0} sipariş.`
    }}</p>
  </div>
}

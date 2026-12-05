// Showcase stage for WeekPicker: the café's shift plan. Pick a week (hover a row: the whole week lights up) and the
// plan of that week appears under it, day by day. The options change the first day of the week, the week numbers, the
// field or inline calendar, the allowed range, a locked week and the language.
import { WeekPicker, parseWeek } from "march/components/time/week-picker"

export const code = `let $week = "2026-W24"
<WeekPicker bind:value={$week} min="2026-W01" max="2026-W52" />`

type V = { firstDay: string; weekNumbers: boolean; inline: boolean; limits: boolean; locked: boolean; locale: string }

const SHIFTS = ["Ayşe · sabah", "Mert · akşam", "Elif · sabah", "Can · tam gün", "Zeynep · akşam", "Ayşe · hafta sonu", "Kapalı"]

export default function WeekPickerDemo(props: { values: V }) {
  let $week: string | null = "2026-W24"
  const first = () => (props.values.firstDay === "auto" ? undefined : Number(props.values.firstDay))
  const days = () => {
    const fd = first() ?? (props.values.locale === "en" ? 0 : 1)
    const w = parseWeek($week, fd)
    if (!w) return []
    const fmt = new Intl.DateTimeFormat(props.values.locale, { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(`${w.start}T00:00:00Z`)
      d.setUTCDate(d.getUTCDate() + i)
      return `${fmt.format(d)} — ${SHIFTS[i]}`
    })
  }
  return <div class="sc-col" sx={{ gap: 3 }}>
    {() => {
      // drawn again when an option changes (inline and firstDay are read once, at creation)
      const v = props.values
      return <WeekPicker value={$week} onChange={(x: string | null) => { $week = x }} inline={v.inline} locale={v.locale}
        firstDay={first()} weekNumbers={v.weekNumbers} min={v.limits ? "2026-W10" : undefined} max={v.limits ? "2026-W40" : undefined}
        isDisabled={v.locked ? (w: string) => w === "2026-W26" : undefined}
        labels={{ choose: "Vardiya haftası seçin", placeholder: "Hafta seçin" }} aria-label="Vardiya haftası" />
    }}
    <div sx={{ flex: "col", gap: 1, text: "sm" }} role="status" aria-live="polite">
      {() => ($week ? days().map((d) => <span>{d}</span>) : <span class="m-muted">Bir hafta seçin: o haftanın vardiyaları burada görünür.</span>)}
    </div>
  </div>
}

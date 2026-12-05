// Showcase stage for TimeZonePicker: an invitation to the HADİ team's live Q&A on Friday 20:00 İzmir time. Choose
// where the guest is (type a city, a country such as "Almanya", an abbreviation such as "PST" or an offset such as
// "+9", or press the pin to use this device's zone) and the card says the event's time there. The options change the
// detect button, the flags, the time at the field's end, the recent picks, the zone list, the clock and the language.
import { TimeZonePicker } from "march/components/time/time-zone-picker"

export const code = `let $zone = "Europe/Istanbul"
<TimeZonePicker bind:value={$zone} />`

type V = { detect: boolean; flags: boolean; showNow: boolean; recent: boolean; few: boolean; hour12: string; locale: string }

// Friday 20:00 in İzmir (UTC+3 all year) of the coming week
const eventAt = (): number => {
  const d = new Date()
  const days = (5 - d.getUTCDay() + 7) % 7 || 7
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + days, 17, 0)
}
const FEW = ["Europe/Istanbul", "Europe/Berlin", "Europe/London", "America/New_York", "America/Los_Angeles", "Asia/Tokyo", "Asia/Dubai", "Australia/Sydney"]

export default function TimeZonePickerDemo(props: { values: V }) {
  let $zone: string | null = "Europe/Berlin"
  const at = eventAt()
  const there = () => {
    if (!$zone) return "Konuğun saat dilimini seçin."
    const v = props.values
    const f = new Intl.DateTimeFormat(v.locale, { timeZone: $zone, weekday: "long", hour: "2-digit", minute: "2-digit", ...(v.hour12 === "auto" ? {} : { hour12: v.hour12 === "12" }) })
    return `Canlı soru-cevap orada: ${f.format(at)}`
  }
  return <div class="sc-col" sx={{ gap: 3 }} style={{ maxWidth: "30rem" }}>
    {() => {
      // drawn again when an option changes (the recent list and the zones are read at creation)
      const v = props.values
      return <TimeZonePicker value={$zone} onChange={(z: string | null) => { $zone = z }} locale={v.locale} detect={v.detect}
        flags={v.flags} showNow={v.showNow} maxRecent={v.recent ? 4 : 0} remember={false}
        recent={v.recent ? ["Europe/Istanbul", "Asia/Tokyo"] : []} zones={v.few ? FEW : undefined}
        hour12={v.hour12 === "auto" ? undefined : v.hour12 === "12"} aria-label="Konuğun saat dilimi" />
    }}
    <p role="status" sx={{ text: "lg" }}>{there}</p>
    <p class="m-muted" sx={{ text: "sm" }}>Etkinlik: Cuma 20:00, İzmir (UTC+3)</p>
  </div>
}

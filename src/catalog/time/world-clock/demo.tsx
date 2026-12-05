// Showcase stage for WorldClock: a support desk's cities. Each shows its time, day or night, the date and how far it
// is from you. The options change the faces, the layout, 12 / 24 hours, the seconds and editing (add with the zone
// picker, remove with ×).
import { WorldClock } from "march/components/time/world-clock"

export const code = `<WorldClock zones={["Europe/Istanbul", "America/New_York", "Asia/Tokyo"]} />`

type V = { variant: string; layout: string; hour12: string; seconds: boolean; editable: boolean }

export default function WorldClockDemo(props: { values: V }) {
  let $zones: (string | { zone: string; label?: string })[] = ["Europe/Istanbul", { zone: "Europe/Berlin", label: "Berlin ofisi" }, "America/New_York", "Asia/Tokyo"]
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      return <WorldClock bind:zones={$zones} variant={v.variant as "analog"} layout={v.layout === "list" ? "list" : "grid"}
        hour12={v.hour12 === "auto" ? undefined : v.hour12 === "12"} seconds={v.seconds} editable={v.editable} size={110} />
    }}
  </div>
}

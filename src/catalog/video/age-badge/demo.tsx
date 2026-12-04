// Showcase stage for AgeBadge: a row of ratings in one system, coloured by their tone, and one on a cover with the
// glass look. Every option reaches a prop.
import { AgeBadge } from "march/components/video/age-badge"

export const code = `<AgeBadge rating="13+" descriptors={["şiddet", "korku"]} />
<AgeBadge rating="PG-13" system="mpa" variant="solid" />
<AgeBadge rating="18+" locked variant="glass" />`

const RATINGS: Record<string, string[]> = { age: ["0+", "7+", "13+", "16+", "18+"], mpa: ["G", "PG", "PG-13", "R", "NC-17"] }

export interface AgeBadgeValues { system: string; variant: string; size: string; descriptors: boolean; locked: boolean }

export default function AgeBadgeDemo(props: { values: AgeBadgeValues }) {
  return <div class="sc-col">
    {() => {
      const v = props.values
      const d = v.descriptors ? ["şiddet", "korku"] : undefined
      return <div class="sc-col" style={{ gap: "1rem" }}>
        <div class="sc-row">{(RATINGS[v.system] ?? RATINGS.age!).map((r) => <AgeBadge rating={r} system={v.system as "age"} variant={v.variant as "outline"} size={v.size as "md"} locked={v.locked} />)}</div>
        <div style={{ position: "relative", width: "18rem", aspectRatio: "16 / 9", borderRadius: ".75rem", background: "center / cover url(/media/cover-1.jpg)" }}>
          <div style={{ position: "absolute", insetInlineStart: ".75rem", bottom: ".75rem" }}>
            <AgeBadge rating={v.system === "mpa" ? "R" : "16+"} system={v.system as "age"} variant="glass" size={v.size as "md"} descriptors={d} locked={v.locked} />
          </div>
        </div>
      </div>
    }}
  </div>
}

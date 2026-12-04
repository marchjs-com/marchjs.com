// Showcase stage for TitleSearch: search the made-up catalogue (type "kuz", "dalga", "gizem"); Turkish letters fold
// ("isik" finds "Işığı"), genre chips filter, results animate into place. Every option reaches a prop.
import { TitleSearch } from "march/components/video/title-search"
import { TITLES } from "../data.ts"

export const code = `<TitleSearch titles={catalogue} genres={["Dram", "Belgesel"]} onPick={(t, el) => openDetail(t, el)} />
<TitleSearch search={(q, signal) => api.search(q, { signal })} />`

export interface TitleSearchValues { variant: string; genres: boolean; suggestions: boolean; count: boolean; expand: boolean; motion: string }

export default function TitleSearchDemo(props: { values: TitleSearchValues }) {
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <TitleSearch titles={TITLES} variant={v.variant as "default"} genres={v.genres ? ["Gizem", "Dram", "Belgesel", "Bilim kurgu", "Aile"] : undefined}
        suggestions={v.suggestions ? ["Kuzey Işığı", "Dalga Boyu", "Mor Halkalar"] : undefined} count={v.count} expand={v.expand} motion={v.motion === "none" ? false : (v.motion as "pop")} />
    }}
  </div>
}

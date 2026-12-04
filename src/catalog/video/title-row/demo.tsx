// Showcase stage for TitleRow: a titled browse row of the made-up catalogue (twice over, so it pages). Arrows page by
// a full view, the dashes at the top end show the page, cards grow on hover. Every option reaches a prop.
import { TitleRow } from "march/components/video/title-row"
import type { TitleCardVariant } from "march/components/video/title-card"
import { TITLES } from "../data.ts"

export const code = `<TitleRow heading="İzlemeye devam et" titles={continuing} variant="continue" onPlay={(t) => play(t.id)} />
<TitleRow heading="Bugün Türkiye'de ilk 10" titles={top} variant="top10" />`

export const MANY = [...TITLES, ...TITLES.map((t) => ({ ...t, id: t.id + "-2" }))]

export interface TitleRowValues { variant: string; perView: string; peek: boolean; arrows: boolean; pager: boolean; seeAll: boolean; loading: boolean; motion: boolean }

export default function TitleRowDemo(props: { values: TitleRowValues }) {
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <TitleRow heading={v.variant === "top10" ? "Bugün ilk 10" : v.variant === "continue" ? "İzlemeye devam et" : "Senin için seçtiklerimiz"} titles={v.variant === "top10" ? TITLES.slice(0, 10) : MANY}
        variant={v.variant as TitleCardVariant} perView={v.perView === "auto" ? "auto" : Number(v.perView)} peek={v.peek} arrows={v.arrows} pager={v.pager} seeAll={v.seeAll} onSeeAll={() => {}}
        loading={v.loading} motion={v.motion ? undefined : false} />
    }}
  </div>
}

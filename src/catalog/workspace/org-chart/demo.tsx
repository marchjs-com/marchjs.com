// Showcase stage for OrgChart: a small company you can reorganise. The options change the team size, the direction,
// the starting depth, the count badges, the toolbar, re-parenting and motion; the strip says who is chosen.
import { OrgChart, type OrgPerson } from "march/components/workspace/org-chart";
import { SMALL, BIG, moveUnder } from "./data.ts";

export const code = `<OrgChart data={company} depth={2} bind:selected={$who}
  onMove={(id, to) => $company = moveUnder($company, id, to)} />`

type V = { team: string; direction: string; depth: number; counts: boolean; toolbar: boolean; move: boolean; motion: boolean }

export default function OrgChartDemo(props: { values: V }) {
  let $who: string | null = null
  let $big: OrgPerson = BIG
  let $small: OrgPerson = SMALL
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => ($who ? `Seçili: ${$who}` : "Bir kişiye tıklayın; fotoğrafı sürükleyerek yöneticisini değiştirin")}</span>
    {() => {
      const v = props.values
      const big = v.team === "big"
      return <OrgChart data={() => (big ? $big : $small)} direction={v.direction === "right" ? "right" : "down"}
        depth={v.depth > 0 ? v.depth : undefined} counts={v.counts} toolbar={v.toolbar} motion={v.motion}
        selected={() => $who} setSelected={(id) => { $who = id }}
        onMove={v.move ? (id, to) => { if (big) $big = moveUnder($big, id, to); else $small = moveUnder($small, id, to) } : undefined} />
    }}
  </div>
}

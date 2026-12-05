// Showcase stage for BentoGrid: a café's dashboard. Tiles of different sizes (today's sales 2×2 with a trend line,
// a 2×1 cover picture, a tall stock warning) pack densely and rise in when seen. Turn on edit mode: drag a tile (or
// Space + arrows) to move it, drag its corner (or Shift + arrows) to resize; the strip shows the new layout.
import { signal } from "march";
import { appUrl } from "march/base";
import { BentoGrid, type BentoTile } from "march/components/workspace/bento-grid";
import { Sparkline } from "march/components/data/sparkline";
import { Picture } from "march/components/media/picture";
import { TILES } from "./playground.ts";

export const code = `let $tiles = [
  { id: "sales", span: "2x2", title: "Bugünkü satış", body: <Sparkline data={hours} />, color: "brand-orange" },
  { id: "orders", title: "Sipariş", body: "146" },
  { id: "new", span: "2x1", title: "Yeni: kış menüsü", media: <Picture src="/kis.jpg" alt="" />, href: "/menu" },
]
<BentoGrid tiles={$tiles} editable={$edit} onChange={(t) => $tiles = t} />`

type V = { columns: string; rowHeight: number; gap: number; dense: boolean; editable: boolean; reveal: string; hover: string; stagger: number; motion: boolean; labels: boolean }

const HOURS = [3, 5, 4, 8, 12, 9, 14, 18, 16, 21, 19, 24]
// the playground's plain tiles, with a trend line and a cover picture added
const START: BentoTile[] = TILES.map((t) => (t.id === "sales" ? { ...t, body: [t.body, <Sparkline data={HOURS} height={56} />] }
  : t.id === "new" ? { ...t, media: <Picture src={appUrl("media/cover-1.jpg")} alt="" />, href: "#menu" } : t)) as BentoTile[]
const OWN = { grid: "Kafe panosu", resize: (n: string) => `${n} karosunu büyüt ya da küçült`, size: (c: number, r: number) => `${c} × ${r} hücre` }

export default function BentoGridDemo(props: { values: V }) {
  const tiles = signal<BentoTile[]>(START)
  const layout = () => tiles().map((t) => `${t.id} ${t.span ?? "1x1"}`).join(" · ")
  return <div class="sc-stage">
    {() => {
      const v = props.values
      return <BentoGrid tiles={tiles} onChange={(t) => tiles.set(t)}
        columns={v.columns === "auto" ? "auto" : Number(v.columns)} minWidth={170} rowHeight={v.rowHeight} gap={v.gap}
        dense={v.dense} editable={v.editable} stagger={v.stagger}
        reveal={v.reveal as "rise"} hover={v.hover as "lift"} motion={v.motion}
        labels={v.labels ? OWN : undefined} />
    }}
    <span class="sc-strip-label" aria-live="polite">{() => `Yerleşim: ${layout()}`}</span>
  </div>
}

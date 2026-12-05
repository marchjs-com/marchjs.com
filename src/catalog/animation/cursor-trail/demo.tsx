// Showcase stage for CursorTrail: move the mouse over the launch banner and a trail follows it. The options change
// the kind (dots, a ribbon, emoji), how many pieces and how tightly they follow. Touch screens show no trail.
import { CursorTrail } from "march/components/animation/cursor-trail"

export const code = `<CursorTrail kind="dots"><Hero /></CursorTrail>`

type V = { kind: string; count: number; follow: number }

export default function CursorTrailDemo(props: { values: V }) {
  return <div class="sc-col" sx={{ gap: 2 }}>
    {() => {
      const v = props.values
      return <CursorTrail kind={v.kind as "dots"} count={v.count} follow={v.follow} emoji={["✨", "🚀", "⭐"]} size={16}>
        <div sx={{ p: 6, radius: 3 }} style={{ minHeight: "13rem", display: "grid", placeItems: "center", textAlign: "center", background: "linear-gradient(135deg, color-mix(in oklab, var(--m-brand-purple) 22%, var(--m-surface)), color-mix(in oklab, var(--m-brand-blue) 18%, var(--m-surface)))" }}>
          <div>
            <strong style={{ fontSize: "1.6rem" }}>March 1.0 geliyor</strong>
            <p sx={{ color: "muted" }}>Fareyi bu alanda gezdirin</p>
          </div>
        </div>
      </CursorTrail>
    }}
  </div>
}

// Showcase stage for VectorPlayer: a "payment done" badge written in March's own JSON format (march.vector/v1): a ring
// draws in, the check draws and pops, sparks fly. The options turn on the controls, the loop, the speed and a marker.
import { VectorPlayer, type VectorDoc } from "march/components/animation/vector-player"

export const code = `<VectorPlayer src={badge} label="Ödeme tamam" controls />`

type V = { controls: boolean; loop: boolean; speed: number; segment: string }
// a "payment done" badge in March's vector format: a ring draws in, the check draws and pops, sparks fly
const BADGE: VectorDoc = {
  format: "march.vector/v1", width: 160, height: 160, duration: 2200,
  markers: [{ name: "intro", start: 0, end: 1300 }, { name: "sparks", start: 1300, end: 2200 }],
  layers: [
    { id: "ring", shape: "circle", cx: 80, cy: 80, r: 54, fill: "none", stroke: "accent", strokeWidth: 10, keys: { draw: [[0, 0], [900, 1, "out"]], rotate: [[0, -90], [900, 0, "out"]] } },
    { id: "check", shape: "path", d: "M54 82l18 18 36-38", fill: "none", stroke: "success", strokeWidth: 11, keys: { draw: [[700, 0], [1200, 1, "out"]], scale: [[1200, 1], [1350, 1.18, "out"], [1550, 1, "in-out"]] }, origin: [80, 80] },
    { id: "spark", shape: "group", children: [0, 1, 2, 3, 4, 5].map((i) => ({ shape: "circle" as const, cx: 80, cy: 80, r: 5, fill: `cat-${(i % 4) + 1}`,
      keys: { x: [[1300, 0], [2000, Math.cos(i * 1.05) * 70, "out"]], y: [[1300, 0], [2000, Math.sin(i * 1.05) * 70, "out"]], opacity: [[1300, 0], [1400, 1], [2200, 0, "in"]] } })) },
  ],
}

export default function VectorPlayerDemo(props: { values: V }) {
  return <div class="sc-col" sx={{ gap: 2 }} style={{ maxWidth: "20rem", marginInline: "auto" }}>
    {() => {
      const v = props.values
      return <VectorPlayer src={BADGE} label="Ödeme tamam" controls={v.controls} loop={v.loop} speed={v.speed} segment={v.segment || null} />
    }}
  </div>
}

// Showcase stage for PathDraw: line art that draws itself: a signature, a delivery route, a heart. Press "Yeniden çiz"
// to draw again. The options change the drawing, the colour, the line width, the fill that fades in and the loop.
import { PathDraw } from "march/components/animation/path-draw"
import { Button } from "march/ui"

export const code = `<PathDraw viewBox="0 0 200 80" stroke="accent" width={3} paths={["M10 50 C 40 10, 60 10, 70 50 S 110 80, 130 30"]} />`

type V = { drawing: string; stroke: string; width: number; fill: boolean; loop: boolean }

const ART: Record<string, { viewBox: string; paths: string[] }> = {
  signature: { viewBox: "0 0 220 80", paths: ["M12 52c10-30 26-38 30-20s-10 34 4 30 18-40 26-36-4 30 8 30 14-22 22-22 4 18 14 18 20-30 30-30", "M150 50c8-14 20-16 22-6s-12 14-6 18 22-10 32-20"] },
  route: { viewBox: "0 0 220 120", paths: ["M20 100 C 60 100, 50 40, 100 50 S 150 100, 200 20"] },
  heart: { viewBox: "0 0 100 90", paths: ["M50 80S10 56 10 30a20 20 0 0 1 40-6 20 20 0 0 1 40 6c0 26-40 50-40 50z"] },
}

export default function PathDrawDemo(props: { values: V }) {
  let $n = 0
  return <div class="sc-col" sx={{ gap: 2 }} style={{ alignItems: "center" }}>
    <Button size="sm" variant="secondary" on:click={() => { $n++ }}>Yeniden çiz</Button>
    {() => {
      const v = props.values
      const a = ART[v.drawing] ?? ART.signature
      return <div style={{ width: "min(100%, 22rem)" }}>
        <PathDraw viewBox={a.viewBox} paths={a.paths} stroke={v.stroke} width={v.width} fill={v.fill && v.drawing === "heart" ? "brand-pink" : undefined}
          loop={v.loop} trigger="mount" play={() => $n} label="Çizim" />
      </div>
    }}
  </div>
}

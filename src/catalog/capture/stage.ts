// A drawn viewfinder for the capture cards: march/capture/demo's stand-in camera (no device, no permission) as a canvas
// that fills its box. The viewfinder parts (grid, level, focus, zoom) are drawn over it.
import { demoSource, type DemoSourceScene } from "march/capture/demo"

export function finder(scene: DemoSourceScene = "studio"): HTMLCanvasElement {
  const d = demoSource({ width: 960, height: 540, scene })
  for (const [k, v] of [["width", "100%"], ["height", "100%"], ["object-fit", "cover"], ["display", "block"], ["position", "absolute"], ["inset", "0"]] as const) d.canvas.style.setProperty(k, v)
  return d.canvas
}

/** The positioned 16:9 frame the parts sit in. */
export const FRAME = { position: "relative", aspectRatio: "16 / 9", borderRadius: "1.25rem", overflow: "hidden", background: "#111", maxWidth: "45rem", width: "100%", marginInline: "auto" } as const

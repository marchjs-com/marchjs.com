// Showcase stage for CurveEditor: a sample photo (drawn in code) with the curve applied live, the editor beside it with
// the photo's histogram behind the curve. Every option goes to the editor; the look buttons set a new value from
// outside, so the curve glides to it (motion).
import { untrack } from "march";
import { CurveEditor, identityCurves, type CurvesParams, type CurveChannel } from "march/components/photo/curve-editor";
import { Picture } from "march/components/media/picture";
import { Button } from "march/components/actions/button";
import { samplePhoto, type SampleId } from "march/image/samples";
import { rasterFrom, histogram, drawRaster, makeCanvas, render as renderImage, type Raster } from "march/image";
import { curves } from "march/image/ops/curves";
import type { CurveEditorValues } from "./playground.ts";

export const code = `<CurveEditor bind:value={$curves} bind:channel={$channel} histogram={histogram(photo)} onCommit={(v) => doc.set("curves", v)} />`

const LOOKS: { label: string; value: CurvesParams }[] = [
  { label: "S eğrisi", value: { ...identityCurves(), rgb: [[0, 0], [0.25, 0.19], [0.75, 0.82], [1, 1]] } },
  { label: "Soluk film", value: { ...identityCurves(), rgb: [[0, 0.1], [0.5, 0.52], [1, 0.94]], b: [[0, 0.06], [1, 0.95]] } },
  { label: "Sıcak akşam", value: { ...identityCurves(), r: [[0, 0], [0.5, 0.56], [1, 1]], b: [[0, 0], [0.5, 0.44], [1, 1]] } },
]

const photos = new Map<string, Raster>()
const photo = (id: string): Raster => { let r = photos.get(id); if (!r) { r = rasterFrom(samplePhoto(id as SampleId, 720), { maxSide: 720 }); photos.set(id, r); } return r }

export default function CurveEditorDemo(props: { values: CurveEditorValues }) {
  let $curves: CurvesParams = LOOKS[1]!.value
  let $channel: CurveChannel = "rgb"
  let $commits = 0
  return <div class="sc-col">
    <div class="sc-row">
      {LOOKS.map((l) => <Button size="sm" variant="ghost" on:click={() => { $curves = l.value }}>{l.label}</Button>)}
      <Button size="sm" variant="ghost" on:click={() => { $curves = identityCurves() }}>Düz</Button>
    </div>
    {() => {
      const v = props.values
      const src = photo(v.photo)
      const out = makeCanvas(src.width, src.height) as HTMLCanvasElement
      // the photo through the curve (the same op the editor's value feeds)
      const paint = (c: CurvesParams) => drawRaster(renderImage(src, [curves(c)]), out)
      untrack(() => paint($curves))
      return <div sx={{ flex: ["row", "wrap"], gap: 4 }}>
        <div style={{ flex: "1 1 18rem", minWidth: "14rem" }}>
          <Picture source={out} />
        </div>
        <div sx={{ flex: "col", gap: 2 }} style={{ flex: "1 1 16rem", minWidth: "14rem", maxWidth: "24rem" }}>
          {untrack(() => <CurveEditor bind:value={$curves} bind:channel={$channel}
            channels={v.channels === "all" ? true : v.channels === "none" ? false : ["rgb"]}
            histogram={v.histogram ? histogram(src) : null}
            grid={v.grid === "off" ? false : Number(v.grid)}
            ghosts={v.ghosts} readout={v.readout} reset={v.reset}
            readonly={v.readonly} disabled={v.disabled} motion={v.motion}
            onChange={paint} onCommit={() => { $commits++ }} />)}
          <small>Tam çizim (onCommit): {$commits} kez · noktaya çift tıkla: sil · + ekler, oklar taşır</small>
        </div>
      </div>
    }}
  </div>
}

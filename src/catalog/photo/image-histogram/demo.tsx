// Showcase stage for ImageHistogram: a sample photo (drawn in code) under an exposure slider; the histogram counts the
// rendered photo again as the slider moves and its bins morph to the new shape. The clipping buttons paint the clipped
// pixels on the photo (shadows blue, highlights red). Every option goes to the histogram.
import { untrack } from "march";
import { ImageHistogram } from "march/components/photo/image-histogram";
import { AdjustSlider } from "march/components/photo/adjust-slider";
import { Picture } from "march/components/media/picture";
import { samplePhoto, type SampleId } from "march/image/samples";
import { rasterFrom, drawRaster, makeCanvas, render as renderImage, type Raster } from "march/image";
import { exposure } from "march/image/ops/exposure";
import type { ImageHistogramValues } from "./playground.ts";

export const code = `<ImageHistogram source={$preview} onClip={(side, on) => showClipping(side, on)} />`

const photos = new Map<string, Raster>()
const photo = (id: string): Raster => { let r = photos.get(id); if (!r) { r = rasterFrom(samplePhoto(id as SampleId, 600), { maxSide: 600 }); photos.set(id, r); } return r }

export default function ImageHistogramDemo(props: { values: ImageHistogramValues }) {
  let $ev = 0.4
  return <div class="sc-col">
    {() => {
      const v = props.values
      const src = photo(v.photo)
      const out = makeCanvas(src.width, src.height) as HTMLCanvasElement
      const clip = { low: false, high: false }
      let $shown: Raster = src
      // the photo at this exposure; clipped pixels painted while their button is pressed
      const paint = () => {
        const r = renderImage(src, [exposure($ev.peek())])
        drawRaster(r, out)
        if (clip.low || clip.high) {
          const x = out.getContext("2d")!, img = x.getImageData(0, 0, out.width, out.height), d = img.data
          for (let i = 0; i < d.length; i += 4) {
            if (clip.high && (d[i] === 255 || d[i + 1] === 255 || d[i + 2] === 255)) { d[i] = 255; d[i + 1] = 40; d[i + 2] = 60 }
            else if (clip.low && (d[i] === 0 || d[i + 1] === 0 || d[i + 2] === 0)) { d[i] = 40; d[i + 1] = 110; d[i + 2] = 255 }
          }
          x.putImageData(img, 0, 0)
        }
        $shown = r
      }
      untrack(paint)
      return <div sx={{ flex: ["row", "wrap"], gap: 4 }}>
        <div style={{ flex: "1 1 18rem", minWidth: "14rem" }}>
          <Picture source={out} />
        </div>
        <div sx={{ flex: "col", gap: 3 }} style={{ flex: "1 1 16rem", minWidth: "14rem", maxWidth: "24rem" }}>
          <ImageHistogram source={$shown} mode={v.mode as "overlay"} clipping={v.clipping} smooth={v.smooth} height={v.height}
            threshold={v.threshold / 100} label="Fotoğrafın histogramı" motion={v.motion}
            onClip={(side, on) => { clip[side] = on; paint() }} />
          <AdjustSlider label="Pozlama" bind:value={$ev} min={-3} max={3} step={0.05} unit="EV" onChange={paint} />
          <small>Pozlamayı kaydırın: kutular yeni biçime akar. Uçlardaki üçgenler kırpılan pikselleri boyar.</small>
        </div>
      </div>
    }}
  </div>
}

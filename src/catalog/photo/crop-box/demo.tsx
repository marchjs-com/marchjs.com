// Showcase stage for CropBox: a sample city photo (drawn in code), tilted 4° on purpose so "Düzelt" (detectHorizon)
// has something to level, under the frame, for the Playground values (playground.ts). The crop survives a rebuilt box.
import { CropBox, FULL_CROP, type CropRect } from "march/components/photo/crop-box";
import { ImageView } from "march/components/photo/image-view";
import { samplePhoto } from "march/image/samples";
import { rasterFrom, render } from "march/image";
import { rotate } from "march/image/ops/rotate";
import { CONTROLS, OWN_LABELS, type CropBoxValues } from "./playground.ts";

let tilted: ReturnType<typeof render> | null = null;
const photo = () => (tilted ??= render(rasterFrom(samplePhoto("city", 960)), [rotate(4, false)]));

export default function CropBoxDemo(props: { values: CropBoxValues }) {
  let $crop: CropRect = { ...FULL_CROP, x: 0.12, y: 0.1, w: 0.7, h: 0.75 }
  const pct = (n: number) => `${Math.round(n * 100)}%`
  return <div class="sc-ed-one">
    {() => {
      const v = props.values
      return <CropBox value={$crop} onChange={(c: CropRect) => { $crop = c }} source={photo()}
        aspect={v.aspect === "free" ? undefined : Number(v.aspect)} shape={v.shape as "rect"} grid={v.grid as "thirds"}
        controls={CONTROLS[v.controls]} aspects={v.aspects ? undefined : false} minSize={v.minSize} motion={v.motion}
        labels={v.labels ? OWN_LABELS : undefined} readonly={v.readonly} aria-label="Şehir fotoğrafını kırp">
        <ImageView src={photo()} compare="off" alt="Gece şehir silueti" />
      </CropBox>
    }}
    <p class="m-muted">{`Kırpma: ${pct($crop.w)} × ${pct($crop.h)}, konum ${pct($crop.x)} / ${pct($crop.y)}${$crop.angle ? `, açı ${$crop.angle.toFixed(1)}°` : ""}`}</p>
  </div>
}

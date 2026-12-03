// Showcase stage for FilterStrip: a sample photo (drawn in code) in an ImageView above the strip; hovering a thumbnail
// shows that look live, a press keeps it, the slider sets its strength. For the Playground values (playground.ts).
import { FilterStrip, type Look } from "march/components/photo/filter-strip";
import { ImageView } from "march/components/photo/image-view";
import { rasterFrom, type Raster } from "march/image";
import { look } from "march/image/looks";
import { samplePhoto, type SampleId } from "march/image/samples";
import { OWN_LABELS, type FilterStripValues } from "./playground.ts";

const big = new Map<string, Raster>(), small = new Map<string, Raster>();
const get = (m: Map<string, Raster>, id: string, w: number) => { let r = m.get(id); if (!r) { r = rasterFrom(samplePhoto((id || "food") as SampleId, w)); m.set(id, r); } return r; };

export default function FilterStripDemo(props: { values: FilterStripValues }) {
  let $look: string | null = "warm"
  let $amount = 100
  let $hover: Look | null = null
  return <div class="sc-ed-one">
    <ImageView src={get(big, props.values.photo, 1000)} ops={look($hover?.id ?? $look ?? "", $hover ? 1 : $amount / 100)} ratio="16 / 9" fit="cover" compare="off" motion={props.values.motion} alt="Örnek fotoğraf" />
    {() => {
      const v = props.values
      return <FilterStrip source={v.photo ? get(small, v.photo, 400) : undefined} value={$look} onChange={(id: string | null) => { $look = id }}
        strength={$amount} onStrength={(x: number) => { $amount = x }} onPreview={(l: Look | null) => { $hover = l }}
        layout={v.layout as "strip"} thumbSize={v.thumbSize} slider={v.slider} original={v.original} motion={v.motion}
        labels={v.labels ? OWN_LABELS : undefined} readonly={v.readonly} />
    }}
  </div>
}

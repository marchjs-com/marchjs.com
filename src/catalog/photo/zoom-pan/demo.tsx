// Showcase stage for ZoomPan: a photo drawn by March's sample scenes (no third-party image). The view takes every
// option; the line under it follows the zoom (bind:zoom) and the scene can be switched.
import { ZoomPan } from "march/components/photo/zoom-pan"
import type { ZoomControl } from "march/components/photo/zoom-pan"
import { Segmented } from "march/components/forms/segmented"
import { samplePhoto, type SampleId } from "march/image/samples"

export const code = `<ZoomPan bind:zoom={$zoom}>{samplePhoto("landscape", 1600, 1067)}</ZoomPan>
<ZoomPan bind:zoom={$zoom} wheel="scroll" drag={false} controls={["out", "percent", "in"]}>{canvas}</ZoomPan>`

type V = { fit: "contain" | "cover"; controls: string; wheel: "zoom" | "scroll"; drag: boolean; pixelGrid: boolean; max: number; motion: boolean; view: string }

const CONTROLS: Record<string, boolean | ZoomControl[]> = { all: true, compact: ["out", "percent", "in"], fit: ["fit"], none: false }
const SCENES: { value: SampleId; label: string }[] = [{ value: "landscape", label: "Gün batımı" }, { value: "city", label: "Şehir" }, { value: "portrait", label: "Portre" }, { value: "food", label: "Kahvaltı" }]

export default function ZoomPanDemo(props: { values: V }) {
  let $scene: SampleId = "landscape"
  let $zoom: number | null = null
  return <div class="sc-col">
    <Segmented options={SCENES} bind:value={$scene} aria-label="Sahne" />
    {() => {
      const v = props.values
      const photo = samplePhoto($scene, 1600, 1067)
      return <div style={{ height: "24rem" }}>
        <ZoomPan bind:zoom={$zoom} fit={v.fit} controls={CONTROLS[v.controls]} wheel={v.wheel} drag={v.drag} pixelGrid={v.pixelGrid}
          max={v.max} motion={v.motion} labels={{ view: v.view }}>{photo}</ZoomPan>
      </div>
    }}
    <small>Yakınlaştırma: {$zoom == null ? "sığdır" : `${Math.round($zoom * 100)}%`} · tekerlek, sürükle, çift tıkla, + − 0 1</small>
  </div>
}

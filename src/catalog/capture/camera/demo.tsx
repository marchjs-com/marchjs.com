// Showcase stage for Camera: the drawn stand-in camera (march/capture/demo: no device, no permission), so every mode,
// look and control works on any computer. Photos land in a strip under it; a QR mode reads a code through the
// detectCode hook (here: a fixed answer after a second). Every option rebuilds the camera.
import { Camera, type CameraMode } from "march/components/capture/camera"
import { Picture } from "march/components/media/picture"

export const code = `<Camera onPhoto={(blob, meta) => upload(blob, meta)} onVideo={(blob) => save(blob)} />
<Camera source="demo" modes={["photo", "video", "qr"]} aspect="3:4" grid="thirds" onCode={(text) => open(text)} />`

export interface CameraValues { aspect: string; modes: string; mode: string; grid: string; level: boolean; flash: boolean; filtersBar: boolean; zoom: boolean; flip: boolean;
  modeDial: boolean; controls: boolean; timer: number; maxZoom: number; mirror: boolean; motion: boolean }

const MODE_SETS: Record<string, CameraMode[]> = {
  all: ["photo", "video", "portrait", "burst", "timer", "qr", "document"],
  photo: ["photo", "portrait", "burst", "timer"],
  scan: ["qr", "document"],
}

export default function CameraDemo(props: { values: CameraValues }) {
  let $shots: string[] = []
  let $said = "Deklanşöre ya da Boşluk tuşuna basın."
  const keep = (blob: Blob) => { $shots = [URL.createObjectURL(blob), ...$shots].slice(0, 6) }
  return <div class="sc-col" style={{ width: "100%", maxWidth: "46rem", marginInline: "auto" }}>
    {() => {
      const v = props.values
      const modes = MODE_SETS[v.modes] ?? MODE_SETS.all!
      return <div style={{ height: "30rem" }}>
        <Camera source="demo" modes={modes} mode={modes.includes(v.mode as CameraMode) ? (v.mode as CameraMode) : modes[0]} aspect={v.aspect as "full"}
          grid={v.grid === "off" ? false : v.grid === "button" ? true : (v.grid as "thirds")} level={v.level} flash={v.flash} filtersBar={v.filtersBar} zoom={v.zoom}
          flip={v.flip} modeDial={v.modeDial} controls={v.controls} timer={v.timer as 3} maxZoom={v.maxZoom} mirror={v.mirror} motion={v.motion ? undefined : false}
          onPhoto={(b: Blob) => { keep(b); $said = "Fotoğraf çekildi." }} onVideo={(b: Blob) => { $said = `Video kaydedildi (${Math.round(b.size / 1024)} KB).` }}
          detectCode={() => new Promise((r) => setTimeout(() => r({ text: "https://marchjs.com" }), 900))} onCode={(t: string) => { $said = `Kod: ${t}` }} />
      </div>
    }}
    <p class="sc-strip-label" aria-live="polite">{() => $said}</p>
    <div class="sc-row">{() => $shots.map((u) => <div style={{ width: "4.5rem", height: "3.4rem", borderRadius: ".5rem", overflow: "hidden" }}><Picture src={u} alt="" fit="cover" /></div>)}</div>
  </div>
}

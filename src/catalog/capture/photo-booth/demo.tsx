// Showcase stage for PhotoBooth: the booth on the demo scene (no camera asked). The print beside the viewfinder shows
// the layout, frame, title and date at once; "Çekimi başlat" (or the shutter, or Space) runs a session, so the
// countdown, prompts, flash, flight and developing options show there. Every option rebuilds the booth.
import { PhotoBooth, type PhotoBoothApi } from "march/components/capture/photo-booth";
import { Button } from "march/components/actions/button";

export const code = `<PhotoBooth source="demo" shots={4} layout="strip" frame="hadi" title="HADİ Fest"
  onDone={(image, shots) => upload(image)} />
<PhotoBooth source={stream} layout="polaroid" frame="night" countdown={5} kiosk resetAfter={45}
  prompts={["Kocaman gülümse!", "Şimdi komik surat!"]} develop="print" />`

type V = { shots: number; countdown: number; layout: string; frame: string; title: string; date: boolean; filterChooser: boolean; prompts: boolean;
  mirror: boolean; ring: boolean; flash: boolean; develop: string; fly: boolean; paper: boolean; strip: boolean; counter: boolean; kiosk: boolean; motion: boolean }

const PROMPTS = ["Poz ver!", "Kocaman gülümse!", "Komik surat!", "Şaşırmış bak!", "HADİ de!"]

export default function PhotoBoothDemo(props: { values: V }) {
  let booth: PhotoBoothApi | null = null
  let $log = "Baskı hazır olunca burada görünür."
  return <div class="sc-col">
    <div class="sc-row">
      <Button size="sm" variant="primary" data-audit-try on:click={() => { void booth?.start() }}>Çekimi başlat</Button>
      <Button size="sm" variant="ghost" on:click={() => booth?.reset()}>Sıfırla</Button>
    </div>
    {() => {
      const v = props.values
      return <PhotoBooth source="demo" shots={v.shots} countdown={v.countdown} layout={v.layout as "strip"} frame={v.frame as "classic"}
        title={v.title || false} date={v.date ? undefined : false} filterChooser={v.filterChooser} prompts={v.prompts ? PROMPTS : false}
        mirror={v.mirror} ring={v.ring} flash={v.flash} develop={v.develop === "none" ? false : (v.develop as "fade")} fly={v.fly}
        paper={v.paper} strip={v.strip} counter={v.counter} kiosk={v.kiosk} resetAfter={20} motion={v.motion}
        api={(b: PhotoBoothApi) => { booth = b }}
        onDone={(image: Blob | null, shots: (Blob | null)[]) => { $log = `${shots.length} fotoğraf, baskı ${Math.round((image?.size ?? 0) / 1024)} KB.` }} />
    }}
    <p class="sc-strip-label" aria-live="polite">{() => $log}</p>
  </div>
}

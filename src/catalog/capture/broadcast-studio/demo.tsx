// Showcase stage for BroadcastStudio: every source drawn (no camera or screen asked), the virtual set keyed on the GPU
// (march/vfx chromaKey on a drawn green screen, over a drawn city), vfx transitions in the picker. Press 1–4 for
// Preview, Enter (or Yayına al) to take; Go live hands the program to a stand-in hook that only counts. Every option
// rebuilds the studio.
import { BroadcastStudio, type StudioTransition } from "march/components/capture/broadcast-studio"
import { videoFx } from "march/vfx"
import { chromaKey } from "march/vfx/filters/chroma-key"
import { slide } from "march/vfx/transitions/slide"
import { zoom } from "march/vfx/transitions/zoom"
import { demoScene } from "march/vfx/demo"
import { SCRIPT } from "../teleprompter/demo.tsx"

export const code = `<BroadcastStudio videoFx={videoFx} keyer={chromaKey({ bg: "input", background: "set" })} set={backdrop}
  transitions={[{ id: "slide", label: "Kaydır", transition: slide() }]} script={script} lowerThird={{ name: "Ayşe Yılmaz", title: "Sunucu" }}
  destinations={[{ id: "a", name: "Video sitesi", url: "rtmp://…" }]} onGoLive={(stream, to) => myServer.publish(stream, to)} />`

export interface BroadcastStudioValues { transitions: boolean; virtualSet: boolean; previewMonitor: boolean; panel: boolean; nameTags: boolean; lowerThird: boolean; ticker: boolean; logo: boolean; goLive: boolean; motion: boolean }

const TRANSITIONS: StudioTransition[] = [
  { id: "slide", label: "Kaydır", transition: slide({ direction: "left" }) },
  { id: "zoom", label: "Yakınlaş", transition: zoom() },
]

export default function BroadcastStudioDemo(props: { values: BroadcastStudioValues }) {
  const set = document.createElement("canvas")
  demoScene(set, { scene: "city", width: 960, height: 540 })
  let $log = "Bir sahneyi 1–4 ile önizlemeye alın, Enter ile yayına geçirin."
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <BroadcastStudio demo title="HADİ Canlı" videoFx={v.virtualSet || v.transitions ? videoFx : undefined}
        keyer={v.virtualSet ? chromaKey({ bg: "input", background: "set" }) : undefined} set={v.virtualSet ? set : undefined}
        transitions={v.transitions ? TRANSITIONS : undefined} script={SCRIPT} previewMonitor={v.previewMonitor} panel={v.panel} nameTags={v.nameTags}
        sources={[{ id: "host", name: "Ayşe", kind: "camera", input: "demo" }, { id: "guest", name: "Mert", kind: "camera", input: "demo" }, { id: "screen", name: "Sunum", kind: "screen", input: "demo" }]}
        lowerThird={v.lowerThird ? { name: "Ayşe Yılmaz", title: "Sunucu" } : undefined} ticker={v.ticker ? "March ile kamera, ekran kaydı ve canlı yayın tek sayfada" : undefined}
        logo={v.logo ? "HADİ" : undefined} destinations={[{ id: "a", name: "Video sitesi", url: "rtmp://örnek/canlı" }, { id: "b", name: "Topluluk sayfası", on: false }]}
        onGoLive={v.goLive ? (_s: MediaStream, to: { name: string }[]) => { $log = `Yayında: ${to.map((d) => d.name).join(", ") || "hedef yok"}`; return () => { $log = "Yayın bitti." } } : undefined}
        onProgramChange={(id: string) => { $log = `Programda: ${id}` }} motion={v.motion ? undefined : false} />
    }}
    <p class="sc-strip-label" aria-live="polite">{() => $log}</p>
  </div>
}

// Showcase stage for VideoMonitor: the source monitor of an editor on the site's 12-second clip (25 fps). Play with
// Space or J-K-L, set in / out with I and O, step with the arrows, type a timecode into the go-to field; Insert and
// Overwrite report the marked range under the monitor. Every option reaches a prop.
import { VideoMonitor, type MonitorGuide } from "march/components/video/video-monitor"
import { appUrl } from "march/base"
import { signal } from "march"

export const code = `<VideoMonitor src="/clip.webm" fps={25} bind:time={$t} bind:markIn={$in} bind:markOut={$out}
  markers={[{ at: 4, label: "Öğle" }, { at: 8, label: "Gece" }]} onInsert={(e) => insertEdit(e)} onOverwrite={(e) => overwriteEdit(e)} />`

export interface VideoMonitorValues {
  guides: string; timecode: boolean; markBar: boolean; transport: string; shuttle: boolean; rateBadge: boolean; loop: boolean; markers: boolean; readonly: boolean; motion: boolean
}

const PARTS: Record<string, boolean | ("marks" | "goto" | "step" | "play" | "loop" | "edit")[]> = { all: true, play: ["step", "play", "loop"], none: false }
const sec = (t: number | null): string => (t == null ? "—" : `${t.toFixed(2)} sn`)

export default function VideoMonitorDemo(props: { values: VideoMonitorValues }) {
  const said = signal("")
  return <div class="sc-col" style={{ maxWidth: "46rem", width: "100%" }}>
    {() => {
      const v = props.values
      return <VideoMonitor src={appUrl("media/video.webm")} fps={25} duration={12} width={640} height={360} muted
        guides={v.guides === "none" ? false : (v.guides as MonitorGuide)} timecode={v.timecode} markBar={v.markBar} transport={PARTS[v.transport]}
        shuttle={v.shuttle} rateBadge={v.rateBadge} loop={v.loop} readonly={v.readonly} motion={v.motion}
        markers={v.markers ? [{ at: 4, label: "Öğle" }, { at: 8, label: "Gece" }] : undefined}
        onInsert={(e) => said.set(`Ekle: ${sec(e.in)} → ${sec(e.out)}`)} onOverwrite={(e) => said.set(`Üzerine yaz: ${sec(e.in)} → ${sec(e.out)}`)} />
    }}
    <span class="sc-row">{() => said() || "I ve O ile bir aralık işaretleyin, sonra Ekle ya da Üzerine yaz'a basın."}</span>
  </div>
}

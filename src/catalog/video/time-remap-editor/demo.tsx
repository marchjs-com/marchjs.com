// Showcase stage for TimeRemapEditor: the speed of the 4-second "Gün doğumu" clip. Drag a speed pill up or down, a
// key sideways, double-click the graph for a new key; the presets make ramps, bullet time, a freeze or a reverse. The
// clip's new length is under the panel. Every option reaches a prop.
import { TimeRemapEditor } from "march/components/video/time-remap-editor"
import { lengthOf } from "march/video/pro/remap"

export const code = `<TimeRemapEditor bind:clip={$clip} fps={25} time={$playhead} onPreview={(c) => monitor.show(c)} />`

export interface TimeRemapEditorValues {
  mode: string; graph: boolean; modeToggle: boolean; speedField: boolean; reverse: boolean; curve: boolean; frames: boolean; freeze: boolean
  pitch: boolean; presets: boolean; duration: boolean; readonly: boolean; motion: boolean
}

const CLIP = { id: "c-dawn", track: "v1", source: { media: "m-day" }, start: 0, in: 0, out: 4, name: "Gün doğumu" }

export default function TimeRemapEditorDemo(props: { values: TimeRemapEditorValues }) {
  let $clip = CLIP
  return <div class="sc-col" style={{ maxWidth: "40rem", width: "100%" }}>
    {() => {
      const v = props.values
      $clip = CLIP
      return <TimeRemapEditor bind:clip={$clip} fps={25} time={1.5} mode={v.mode as "speed" | "value"} graph={v.graph} modeToggle={v.modeToggle}
        speedField={v.speedField} reverse={v.reverse} curve={v.curve} frames={v.frames} freeze={v.freeze} pitch={v.pitch}
        presets={v.presets ? undefined : false} duration={v.duration} readonly={v.readonly} motion={v.motion} />
    }}
    <span class="sc-row">{() => `Klibin zaman çizelgesindeki uzunluğu: ${lengthOf($clip).toFixed(2)} sn`}</span>
  </div>
}

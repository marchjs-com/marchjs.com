// Showcase stage for CaptionEditor: "Pencere", a four-line poem we wrote, untimed, on the site's synthesized
// /media/melody.wav — switch tap mode on, press play and tap Space on every line; or the site's own melody.lrc with
// word times (select a line to drag its word handles). Drag blocks and edges, split / merge, fix, export. Every option
// reaches the editor: source, tap mode, zoom, snapping and the beat grid, peaks, the overview and list parts, the
// validation rules, read-only and motion.
import { CaptionEditor } from "march/components/player/caption-editor"
import { TRACK, PEAKS } from "./playground.ts"

export const code = `<CaptionEditor bind:track={$poem} media="/media/melody.wav" tap="line" />
<CaptionEditor src="/media/melody.lrc" media="/media/melody.wav" peaks={peaks} bpm={96} zoom={120} />
<CaptionEditor bind:track={$track} player={player} validate={{ maxCps: 15 }} onExport={(fmt, text) => save(fmt, text)} />`

type V = { source: string; tap: string; zoom: number; snap: boolean; bpm: number; waveform: boolean; overview: boolean; list: boolean; validate: string; readonly: boolean; motion: boolean }

export default function CaptionEditorDemo(props: { values: V }) {
  let $poem = TRACK
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      const lrc = v.source === "lrc"
      return <CaptionEditor style={{ width: "100%", "--m-ce-list-h": "16rem" }} media="/media/melody.wav" filename="pencere"
        track={lrc ? undefined : $poem} setTrack={(t: typeof TRACK) => { $poem = t }} src={lrc ? "/media/melody.lrc" : undefined}
        tap={v.tap === "off" ? false : v.tap as "line"} zoom={v.zoom} snap={v.snap} bpm={v.bpm || undefined} peaks={v.waveform ? PEAKS : undefined}
        parts={{ overview: v.overview, list: v.list }} readonly={v.readonly} motion={v.motion}
        validate={v.validate === "off" ? false : v.validate === "strict" ? { maxCps: 15, minDuration: 1 } : undefined} />
    }}
  </div>
}

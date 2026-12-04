// Showcase stage for PianoKeys: a keyboard that plays a march/studio synth. The keyboard makes no sound itself; its
// onNoteOn / onNoteOff go to synth() from march/studio/synth, made on the first key (browsers start sound only after
// a gesture). Every option goes to PianoKeys; the line under it names the last note and its velocity.
import { PianoKeys } from "march/components/studio/piano-keys"
import { synth, PRESETS, type Synth } from "march/studio/synth"
import { audioContext } from "march/audio"
import { midiToName } from "march/av/pitch"
import { signal, onCleanup } from "march"
import { RANGES, HIGHLIGHTS } from "./playground.ts"

export const code = `<PianoKeys from="C3" to="C5" computerKeys onNoteOn={(n, v) => s.noteOn(n, v)} onNoteOff={(n) => s.noteOff(n)} />
<PianoKeys from={60} to={72} highlight={{ C4: "brand-green", E4: true, G4: true }} noteLabels nameStyle="solfege" />
<PianoKeys from="C2" to="C4" orientation="vertical" colors="rainbow" velocity={0.9} active={$playing} />`

export interface PianoKeysValues {
  range: string; noteLabels: string; nameStyle: string; computerKeys: boolean; highlight: string; velocity: string
  size: string; orientation: string; colors: string; sound: string; motion: boolean; disabled: boolean
}

function Stage(props: { v: PianoKeysValues }) {
  const v = props.v
  // the synth is made on the first key (inside the gesture) and goes away with the stage
  let eng: Synth | null = null
  const engine = (): Synth | null => {
    const ctx = audioContext()
    if (!ctx) return null
    if (ctx.state === "suspended") void ctx.resume()
    return (eng ??= synth(ctx, PRESETS[v.sound] ?? PRESETS["Glass Keys"]))
  }
  onCleanup(() => eng?.dispose())
  const last = signal("henüz bir tuşa basılmadı")
  const [from, to] = RANGES[v.range] ?? RANGES["two"]!
  const labels = v.noteLabels === "all" ? true : v.noteLabels === "none" ? false : "c"
  type HL = Parameters<typeof PianoKeys>[0]["highlight"]
  const highlight = HIGHLIGHTS[v.highlight] as HL
  return <div class="sc-col" sx={{ gap: 3 }}>
    <PianoKeys from={from} to={to} noteLabels={labels} nameStyle={v.nameStyle as "letters" | "solfege"} computerKeys={v.computerKeys}
      highlight={highlight} velocity={v.velocity === "fixed" ? 0.8 : "position"} size={v.size as "sm" | "md" | "lg"}
      orientation={v.orientation as "horizontal" | "vertical"} colors={v.colors as "accent" | "rainbow"} motion={v.motion} disabled={v.disabled}
      labels={{ keyboard: "Piyano klavyesi" }}
      onNoteOn={(n, vel) => { engine()?.noteOn(n, vel); last.set(`${midiToName(n, { names: v.nameStyle as "letters" | "solfege" })} · hız %${Math.round(vel * 100)}`) }}
      onNoteOff={(n) => eng?.noteOff(n)} />
    <span class="sc-demo-call">{() => `Son nota: ${last()}${v.computerKeys ? " · klavye odaktayken A W S E D… çalar, Z / X oktav, Boşluk sürdürür" : ""}`}</span>
  </div>
}

export default function PianoKeysDemo(props: { values: PianoKeysValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

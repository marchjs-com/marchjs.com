// Showcase stage for Metronome: the real metronome on march/audio's shared context (the first press of Start lets the
// browser make sound). Every option goes to Metronome; the stage is rebuilt when one changes, so props read only at
// start (sound, countIn, trainer) apply too. The line under it follows bind:bpm and onBeat.
import { Metronome } from "march/components/studio/metronome";

export const code = `<Metronome bind:bpm={$bpm} signature="9/8" subdivision={2} />
<Metronome bpm={90} trainer={{ every: 4, step: 5, max: 140 }} countIn={1} onBeat={(beat, bar) => log(bar, beat)} />
const { downbeat } = countIn(audioContext(), { bars: 1, bpm: 100 }); recorder.startAt(downbeat);`

export interface MetronomeValues { bpm: number; signature: string; subdivision: number; clickSound: string; visual: string; sound: boolean; countIn: number; trainer: boolean; tap: boolean; motion: boolean }

function Stage(props: { v: MetronomeValues }) {
  const v = props.v
  let $bpm = v.bpm
  let $beat = ""
  const sub = v.subdivision as 1 | 2 | 3 | 4
  const click = v.clickSound as "wood" | "beep" | "click"
  const visual = v.visual as "both" | "pendulum" | "dots"
  return <div class="sc-col" sx={{ gap: 3 }}>
    <Metronome bind:bpm={$bpm} signature={v.signature} subdivision={sub} clickSound={click} visual={visual} sound={v.sound}
      countIn={v.countIn} trainer={v.trainer ? { every: 2, step: 5, max: 200 } : undefined} motion={v.motion} parts={{ tap: v.tap }}
      onBeat={(beat: number, bar: number) => { $beat = bar < 0 ? `sayıp giriş ${beat + 1}` : `ölçü ${bar + 1} · vuruş ${beat + 1}` }} />
    <span class="m-muted">{() => `${$bpm} BPM${$beat ? ` · ${$beat}` : ""}${v.trainer ? " · antrenör her 2 ölçüde +5" : ""}`}</span>
  </div>
}

export default function MetronomeDemo(props: { values: MetronomeValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

// Showcase stage for StepSequencer: a drum machine on march/studio/clock. It makes no sound itself: its `voice` plays
// the built-in kit (kitVoice from march/studio/synth), made on the first Play (browsers start sound only after a
// gesture) and rendered in code (no files). Every option goes to StepSequencer; the line under it reads onStep / onChange.
import { StepSequencer, type SeqTrack } from "march/components/studio/step-sequencer"
import { kitVoice, type KitVoice } from "march/studio/synth"
import { audioContext } from "march/audio"
import { signal } from "march"
import { SEQ_PARTS } from "./playground.ts"

export const code = `<StepSequencer bind:pattern={$beat} voice={kitVoice(audioContext())} />
<StepSequencer preset="Aksak 9/8" lanes={["velocity", "chance", "ratchet"]} onStep={(i, time, hits) => light(i)} />
<StepSequencer bind:pattern={$beat} parts={{ tap: false, swing: false, presets: false }} motion={false} />`

export interface StepSequencerValues { preset: string; lanes: string; parts: string; voice: string; motion: boolean }

function Stage(props: { v: StepSequencerValues }) {
  const v = props.v
  // the kit voice is made on the first Play (the sequencer has just created / resumed the shared AudioContext)
  let kit: KitVoice | null = null
  const voice = v.voice === "kit" ? (row: SeqTrack, time: number, velocity: number) => kit?.(row, time, velocity) : undefined
  const step = signal<number | null>(null), hits = signal(0), bpm = signal(0)
  type Parts = Parameters<typeof StepSequencer>[0]["parts"]
  type Lanes = Parameters<typeof StepSequencer>[0]["lanes"]
  const parts = SEQ_PARTS[v.parts] as Parts
  const lanes = (v.lanes === "all" ? ["velocity", "chance", "ratchet"] : ["velocity"]) as Lanes
  return <div class="sc-col" sx={{ gap: 3 }}>
    <StepSequencer preset={v.preset || undefined} lanes={lanes} parts={parts} motion={v.motion} voice={voice}
      onPlay={(on) => { if (on && !kit && v.voice === "kit") kit = kitVoice(audioContext()); if (!on) step.set(null) }}
      onStep={(i, _t, h) => { step.set(i); hits.set(h.length) }} onChange={(d) => bpm.set(d.bpm)} />
    <span class="sc-demo-call">{() => `${step() == null ? "Çal'a basın ya da adımlara tıklayın" : `adım ${step()! + 1} · ${hits()} vuruş`}${bpm() ? ` · ${bpm()} BPM` : ""}${v.voice === "kit" ? "" : " · sessiz (voice yok)"}`}</span>
  </div>
}

export default function StepSequencerDemo(props: { values: StepSequencerValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

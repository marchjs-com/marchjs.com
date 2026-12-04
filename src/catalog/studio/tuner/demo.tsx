// Showcase stage for Tuner: no microphone needed. By default it listens to a test tone made in code (an oscillator on
// march/audio's shared context, read silently unless "Tonu duy" is on): pick its note and how many cents it is off, or
// let it glide into tune like a string being turned. The "mikrofon" source listens to you instead (the browser asks).
// Every Tuner option goes to Tuner; the stage is rebuilt when one changes. The line under it follows onNote / onInTune.
import { Tuner, type NoteInfo } from "march/components/studio/tuner";
import { audioContext } from "march/audio";
import { midiToHz } from "march/av/pitch";
import { onCleanup } from "march";

export const code = `<Tuner instrument="guitar" />                                   // the microphone (asks on Start)
<Tuner source={oscillator} instrument="baglama" names="solfege" a4={442} onInTune={(n) => toast(n.name)} />
<Tuner source={audioSource(stream)} display="strobe" tolerance={3} />`

export interface TunerValues { source: string; note: number; cents: number; glide: boolean; hear: boolean; instrument: string; names: string; a4: number; tolerance: number; display: string; motion: boolean }

// the test tone: an oscillator at the note (A4 = 440 Hz), `cents` off, read by the Tuner through march/audio
function testTone(v: TunerValues): AudioNode | (() => number) {
  const ctx = audioContext()
  if (!ctx) return () => 0.7 // no Web Audio: march/audio's synthetic 220 Hz tone
  const osc = ctx.createOscillator()
  osc.type = "triangle"
  osc.frequency.value = midiToHz(v.note, 440)
  osc.detune.setValueAtTime(v.cents, ctx.currentTime)
  // glide: the "string" is turned into tune over a few seconds after the sound starts
  if (v.glide) osc.detune.setTargetAtTime(0, ctx.currentTime + 1.5, 1.4)
  const ear = ctx.createGain()
  ear.gain.value = 0.06
  if (v.hear) osc.connect(ear).connect(ctx.destination)
  osc.start()
  onCleanup(() => { osc.stop(); osc.disconnect(); ear.disconnect() })
  return osc
}

function Stage(props: { v: TunerValues }) {
  const v = props.v
  let $heard = ""
  let $tuned = 0
  const source = v.source === "mic" ? "mic" : testTone(v)
  const names = v.names as "en" | "solfege"
  const display = v.display as "both" | "needle" | "strobe"
  return <div class="sc-col" sx={{ gap: 3 }}>
    <Tuner source={source} instrument={v.instrument} names={names} a4={v.a4} tolerance={v.tolerance} display={display} motion={v.motion}
      onNote={(n: NoteInfo | null) => { $heard = n ? `${n.name}${n.octave} · ${n.freq.toFixed(1)} Hz` : "" }} onInTune={() => { $tuned++ }} />
    <span class="m-muted">{() => `${v.source === "mic" ? "Mikrofon: Başlat'a basın, bir tel çalın." : "Test tonu: sayfaya ilk dokunuşta dinlenmeye başlar."}${$heard ? ` · duyulan ${$heard}` : ""}${$tuned ? ` · ${$tuned} kez akort oldu` : ""}`}</span>
  </div>
}

export default function TunerDemo(props: { values: TunerValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

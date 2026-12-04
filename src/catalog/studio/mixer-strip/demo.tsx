// Showcase stage for MixerStrip: one channel bound to a studio track (march/studio) that holds the site's drum loop,
// a reverb bus for its send knob, and the master strip beside it. An audioEngine (march/studio/audio) plays the loop
// once Play is pressed: the LED meter and the peak readout follow the sound, a fader or pan drag is heard while it
// moves and lands as one undo step. Every option goes to the channel strip; a changed option builds a fresh strip.
import { MixerStrip } from "march/components/studio/mixer-strip";
import { Button } from "march/components/actions/button";
import { play, pause } from "march/icons";
import { onCleanup } from "march";
import { studio, transport } from "march/studio/core";
import { audioEngine, afxEffects } from "march/studio/audio";
import "march/afx/effects/reverb";
import "march/afx/effects/compressor";
import { stripProject } from "./playground.ts";

export const code = `<MixerStrip name="Vox" color="cat-2" volume={$vol} onVolumeChange={(v) => $vol = v} level={$level} />
<MixerStrip studio={s} track="drums" engine={engine} onInsertClick={(i, ref) => openPicker(i, ref)} />
<MixerStrip studio={s} master engine={engine} />`

export interface MixerStripValues { name: string; color: string; width: string; meter: boolean; pan: boolean; sends: boolean; inserts: boolean; arm: boolean; readout: boolean; floor: number; motion: boolean }

function Stage(props: { v: MixerStripValues }) {
  const v = props.v
  const s = studio(stripProject())
  const engine = audioEngine(s, { effects: afxEffects })
  const tp = transport({ duration: 12, loop: true, clock: engine.clock })
  onCleanup(() => { tp.dispose(); void (engine.ctx as AudioContext | null)?.close?.() })
  let following = false
  const toggle = () => {
    tp.toggle()
    if (!following) { following = true; void engine.play(tp.time(), tp) }
  }
  const show = { meter: v.meter, pan: v.pan, sends: v.sends, inserts: v.inserts, arm: v.arm, readout: v.readout }
  const width = v.width === "narrow" ? "narrow" : "wide"
  const track = () => s.project().tracks[0]!
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row" sx={{ gap: 2 }}>
      <Button variant="primary" icon={() => (tp.playing() ? pause : play)} on:click={toggle}>{() => (tp.playing() ? "Durdur" : "Çal")}</Button>
      <Button variant="ghost" on:click={() => void s.undo()}>Geri al</Button>
      <span class="m-muted">{() => `Ses ${Math.round((track().volume ?? 1) * 100)} % · pan ${Math.round((track().pan ?? 0) * 100)}${track().muted ? " · sessiz" : ""}${track().solo ? " · solo" : ""}`}</span>
    </div>
    <div class="sc-row" sx={{ gap: 3 }} style={{ alignItems: "stretch" }}>
      <MixerStrip studio={s} track="drums" engine={engine} name={v.name || undefined} color={v.color} width={width} show={show} floor={v.floor} motion={v.motion}
        insertName={(ref) => (ref.id === "compressor" ? "Kompresör" : ref.id)}
        onInsertClick={(i, ref) => s.do("updateTrack", "drums", { effects: ref ? (track().effects ?? []).filter((_, k) => k !== i) : [...(track().effects ?? []), { id: "compressor" }] })} />
      <MixerStrip studio={s} master engine={engine} motion={v.motion} show={{ inserts: v.inserts, readout: v.readout, meter: v.meter }} />
    </div>
  </div>
}

export default function MixerStripDemo(props: { values: MixerStripValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

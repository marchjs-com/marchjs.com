// Showcase stage for Mixer: a real studio project (march/studio) with up to four audio tracks (the site's own drums,
// melody, voice and pad files), two buses (reverb, echo) and the master. An audioEngine (march/studio/audio, with
// afxEffects for the inserts) plays it on a looping transport once Play is pressed: the meters move, fader and knob
// drags are heard while they move and land as one undo step. Every option goes to Mixer; a changed option builds a
// fresh project and console.
import { Mixer } from "march/components/studio/mixer";
import { Button } from "march/components/actions/button";
import { play, pause } from "march/icons";
import { onCleanup, signal } from "march";
import { studio, transport, type EffectRef } from "march/studio/core";
import { mixerProject } from "./playground.ts";
import { audioEngine, afxEffects } from "march/studio/audio";
import "march/afx/effects/reverb";
import "march/afx/effects/delay";
import "march/afx/effects/compressor";

export const code = `const s = studio(project), engine = audioEngine(s, { effects: afxEffects })   // march/studio/audio
<Mixer studio={s} engine={engine} onInsertClick={(target, i, ref) => openPicker(target, i, ref)} />
<Mixer studio={s} width="narrow" sends={false} buses={false} show={{ arm: false, readout: false }} />`

export interface MixerValues { tracks: number; width: string; sends: boolean; inserts: boolean; buses: boolean; master: boolean; arm: boolean; readout: boolean; motion: boolean }

const FX_NAMES: Record<string, string> = { reverb: "Yankı", delay: "Eko", compressor: "Kompresör" }

function Stage(props: { v: MixerValues }) {
  const v = props.v
  const s = studio(mixerProject(v.tracks))
  // the engine follows the project (faders, pans, sends, inserts); its context stays suspended until Play
  const engine = audioEngine(s, { effects: afxEffects })
  const tp = transport({ duration: 12, loop: true, clock: engine.clock })
  onCleanup(() => { tp.dispose(); void (engine.ctx as AudioContext | null)?.close?.() })
  let following = false
  const toggle = () => {
    tp.toggle()
    if (!following) { following = true; void engine.play(tp.time(), tp) }
  }
  // an insert slot: the empty one adds a compressor, a filled one is removed
  const said = signal("")
  const onInsert = (target: string, i: number, ref: EffectRef | null) => {
    const p = s.project()
    const own = target === "master" ? p.master.effects ?? [] : (p.buses.find((b) => b.id === target) ?? p.tracks.find((t) => t.id === target))?.effects ?? []
    const list = ref ? own.filter((_, k) => k !== i) : [...own, { id: "compressor", params: { threshold: -24, ratio: 4 } }]
    if (target === "master") s.do("patch", { master: { ...p.master, effects: list } })
    else if (p.buses.some((b) => b.id === target)) s.do("patch", { buses: p.buses.map((b) => (b.id === target ? { ...b, effects: list } : b)) })
    else s.do("updateTrack", target, { effects: list })
    said.set(ref ? `${FX_NAMES[ref.id] ?? ref.id} kaldırıldı` : "Kompresör eklendi")
  }
  const show = { arm: v.arm, readout: v.readout }
  const width = v.width === "narrow" ? "narrow" : "wide"
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row" sx={{ gap: 2 }}>
      <Button variant="primary" icon={() => (tp.playing() ? pause : play)} on:click={toggle}>{() => (tp.playing() ? "Durdur" : "Çal")}</Button>
      <Button variant="ghost" on:click={() => void s.undo()}>Geri al</Button>
      <span class="m-muted" aria-live="polite">{() => said() || "Faderleri sürükleyin; boş yuvaya basınca kompresör eklenir."}</span>
    </div>
    <Mixer studio={s} engine={engine} width={width} sends={v.sends} inserts={v.inserts} buses={v.buses} master={v.master} show={show} motion={v.motion}
      insertName={(ref) => FX_NAMES[ref.id] ?? ref.id} onInsertClick={onInsert} />
  </div>
}

export default function MixerDemo(props: { values: MixerValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

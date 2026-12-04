// Showcase stage for Synth: the whole instrument panel over march/studio/synth. The patch is plain JSON (bind:patch)
// and the line under the panel reads it back; the engine is made by Synth on the first key (browsers start sound only
// after a gesture). Every option goes to Synth; a changed preset builds a fresh panel from that sound.
import { Synth } from "march/components/studio/synth"
import { Oscilloscope } from "march/components/media/oscilloscope"
import { PRESETS, normalizePatch } from "march/studio/synth"
import { signal } from "march"
import type { ColorToken } from "march/theme"
import { PARTS } from "./playground.ts"

export const code = `<Synth bind:patch={$patch} />                                   // $patch = PRESETS["Warm Pad"]
<Synth engine={synth(ctx, PRESETS["Pluck"])} parts={["presets", "filter", "keys"]} midi />
<Synth bind:patch={$patch} scope={(out) => <Oscilloscope source={out ?? undefined} />} keys={{ size: "sm", from: "C4", to: "C6" }} />`

export interface SynthValues { preset: string; parts: string; keys: string; scope: boolean; midi: boolean; color: string; motion: boolean; readonly: boolean; disabled: boolean }

function Stage(props: { v: SynthValues }) {
  const v = props.v
  // the sound as JSON: a preset filled in (its name keeps the preset picker on it until a knob changes it)
  let $patch = normalizePatch({ ...(PRESETS[v.preset] ?? PRESETS["Warm Pad"]), name: v.preset })
  const notes = signal(0)
  type Parts = Parameters<typeof Synth>[0]["parts"]
  const parts = PARTS[v.parts] as Parts
  const color = (v.color || undefined) as ColorToken | undefined
  const keys = v.keys === "none" ? false : { size: v.keys as "sm" | "md" | "lg", from: "C3", to: "C5" }
  return <div class="sc-col" sx={{ gap: 3 }}>
    <Synth bind:patch={$patch} parts={parts} keys={keys} midi={v.midi} motion={v.motion} readonly={v.readonly} disabled={v.disabled}
      color={color}
      scope={v.scope ? (out) => <Oscilloscope source={out ?? undefined} height={56} label="Synth çıkışı" /> : false}
      onNoteOn={() => notes.set(notes.peek() + 1)} />
    <span class="sc-demo-call">{() => `${$patch.name ?? "özel ses"} · ${$patch.oscillators.length} osilatör · kesim ${Math.round($patch.filter.cutoff)} Hz · ${$patch.mode === "mono" ? "tek ses" : "çok ses"} · ${notes()} nota çalındı`}</span>
  </div>
}

export default function SynthDemo(props: { values: SynthValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

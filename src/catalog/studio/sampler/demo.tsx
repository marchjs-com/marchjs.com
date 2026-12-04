// Showcase stage for Sampler: the 4×4 pads over march/studio's sampler. The sounds are the built-in kit, rendered in
// code once the sampler is on screen (no files); the engine is made on the first hit (browsers start sound only after
// a gesture). Every option goes to Sampler; the line under it reads the last hit and the pads' JSON (bind:pads).
import { Sampler, DEFAULT_PADS, type SamplerPad } from "march/components/studio/sampler"
import { signal } from "march"
import type { ColorToken } from "march/theme"
import { PADS_SMALL, SAMPLER_PARTS } from "./playground.ts"

export const code = `<Sampler bind:pads={$pads} onHit={(i, v) => console.log(i, v)} />
<Sampler engine={sampler(ctx, { destination: mixer.input })} mode="keys" parts={["keys", "editor"]} />
<Sampler pads={myPads} buffers={{ vox: voiceBuffer }} global keyHints={false} hitMotion={false} />`

export interface SamplerValues { pads: string; mode: string; parts: string; computerKeys: boolean; keyHints: boolean; global: boolean; color: string; motion: boolean; readonly: boolean; disabled: boolean }

function Stage(props: { v: SamplerValues }) {
  const v = props.v
  const color = (v.color || undefined) as ColorToken | undefined
  // the pads as JSON: gain, pitch, trim, play mode and choke group of each pad are written back here
  let $pads: SamplerPad[] = v.pads === "small" ? PADS_SMALL.map((p) => ({ ...p })) : DEFAULT_PADS.map((p) => ({ ...p }))
  const last = signal("henüz vuruş yok")
  type Parts = Parameters<typeof Sampler>[0]["parts"]
  const parts = SAMPLER_PARTS[v.parts] as Parts
  return <div class="sc-col" sx={{ gap: 3 }}>
    <Sampler bind:pads={$pads} mode={v.mode === "keys" ? "keys" : undefined} parts={parts} computerKeys={v.computerKeys} keyHints={v.keyHints} global={v.global}
      color={color} motion={v.motion} readonly={v.readonly} disabled={v.disabled}
      onHit={(i, vel) => last.set(`${$pads[i]?.label ?? $pads[i]?.sound ?? i + 1} · hız %${Math.round(vel * 100)}`)} />
    <span class="sc-demo-call">{() => `Son vuruş: ${last()} · ${$pads.length} ped · tuşlar 1–4 / Q–R / A–F / Z–V${v.global ? " (sayfanın her yerinde)" : " (pedler odaktayken)"}`}</span>
  </div>
}

export default function SamplerDemo(props: { values: SamplerValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

// Showcase stage for AmbientMixer: a soundscape mixer whose every sound is synthesized in the browser
// (march/studio/sounds: no files). The mix is plain JSON kept in a signal (bind:mix) and shown under the mixer; the
// sleep timer reports its start and end. Every option goes to AmbientMixer; a changed option builds a fresh mixer.
import { AmbientMixer, type AmbientMix, type MixerKind } from "march/components/studio/ambient-mixer";

export const code = `<AmbientMixer bind:mix={$mix} onTimerEnd={() => toast("İyi geceler")} />
<AmbientMixer kinds={["rain", "cafe", "brown"]} presets={false} timer={[20, 45]} fade={120} motion={false} />`

export interface AmbientMixerValues { kinds: string; presets: boolean; master: boolean; timer: string; fade: number; icons: boolean; motion: boolean; binaural: string }

const KINDS: Record<string, readonly MixerKind[] | undefined> = {
  all: undefined, nature: ["rain", "forest", "waves", "fire", "night"], focus: ["cafe", "rain", "pink", "binaural"], noise: ["white", "pink", "brown"],
}
const NAMES: Record<string, string> = { rain: "yağmur", forest: "orman", cafe: "kafe", waves: "dalga", fire: "ateş", night: "gece", white: "beyaz", pink: "pembe", brown: "kahverengi", binaural: "odak" }
const TIMERS: Record<string, readonly number[] | false> = { off: false, short: [1, 5, 15], long: [15, 30, 60, 90] }

function Stage(props: { v: AmbientMixerValues }) {
  const v = props.v
  let $mix: AmbientMix = { master: 0.8, layers: {} }
  let $status = ""
  const beat = { preset: v.binaural as "delta" | "theta" | "alpha" | "beta" | "gamma" }
  const on = () => Object.entries($mix.layers).filter(([, l]) => l?.on).map(([k, l]) => `${NAMES[k] ?? k} ${Math.round((l?.volume ?? 0) * 100)} %`).join(", ")
  return <div class="sc-col" sx={{ gap: 3 }}>
    <AmbientMixer bind:mix={$mix} kinds={KINDS[v.kinds]} presets={v.presets ? undefined : false} master={v.master} timer={TIMERS[v.timer] ?? false}
      fade={v.fade} icons={v.icons ? undefined : false} motion={v.motion} binaural={beat}
      onPlay={() => { $status = "çalıyor" }} onStop={() => { $status = "durdu" }}
      onTimerStart={(m) => { $status = `uyku zamanlayıcısı ${m} dk` }} onTimerEnd={() => { $status = "iyi geceler" }} onTimerCancel={() => { $status = "zamanlayıcı kapandı" }} />
    <span class="m-muted">{() => `${$status ? `${$status} · ` : ""}ana ses ${Math.round($mix.master * 100)} % · ${on() || "hiçbir katman açık değil: bir kutucuğa basın"}`}</span>
  </div>
}

export default function AmbientMixerDemo(props: { values: AmbientMixerValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

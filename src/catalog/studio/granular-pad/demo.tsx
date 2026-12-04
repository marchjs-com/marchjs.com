// Showcase stage for GranularPad: the grain cloud on march/audio's shared context. The source is the pad's own
// synthesized tone, or one of the site's songs decoded with Web Audio (fetch + decodeAudioData: no <audio>, no blob).
// Every option goes to GranularPad (the sliders are its starting params); the stage is rebuilt when one changes. The
// line under it follows bind:params.
import { GranularPad } from "march/components/studio/granular-pad";
import { audioContext } from "march/audio";
import { appUrl } from "march/base";

export const code = `<GranularPad bind:params={$grains} />                         // a warm pad tone made in code
<GranularPad buffer={songBuffer} params={{ grainSize: 0.06, pitch: 7 }} particles={false} />
<GranularPad bind:params={$grains} knobs={false} freeze={false} labels={{ title: "Doku" }} />`

export interface GranularPadValues { source: string; grainSize: number; pitch: number; density: number; particles: boolean; knobs: boolean; freeze: boolean; motion: boolean }

const FILES: Record<string, string> = { melody: "media/melody.wav", voice: "media/voice.wav", beat: "media/beat.wav" }

function Stage(props: { v: GranularPadValues }) {
  const v = props.v
  let $params = { grainSize: v.grainSize / 1000, pitch: v.pitch, density: v.density, position: 0.3, freeze: false }
  let $buffer: AudioBuffer | null = null
  let $state = v.source === "pad" ? "ready" : "loading"
  const file = FILES[v.source]
  const ctx = audioContext()
  if (file && ctx) {
    // decoding needs no gesture; only the sound itself waits for the first Play
    fetch(appUrl(file)).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b))
      .then((buf) => { $buffer = buf; $state = "ready" }, () => { $state = "failed" })
  } else if (file) $state = "failed"
  const pad = (buffer?: AudioBuffer) => <GranularPad bind:params={$params} buffer={buffer} particles={v.particles} knobs={v.knobs} freeze={v.freeze} motion={v.motion}
    labels={{ title: v.source === "pad" ? "Sıcak pad" : `Taneli ${v.source === "melody" ? "melodi" : v.source === "voice" ? "ses" : "davul"}` }} />
  return <div class="sc-col" sx={{ gap: 3 }}>
    {() => ($state === "loading" ? <span class="m-muted">Ses çözülüyor…</span> : $state === "failed" ? pad() : $buffer ? pad($buffer) : pad())}
    <span class="m-muted">{() => `Konum %${Math.round(($params.position ?? 0) * 100)} · saniyede ${$params.density} tane · ${Math.round(($params.grainSize ?? 0) * 1000)} ms${$params.freeze ? " · donduruldu" : ""} — pedi sürükleyin ya da ok tuşlarıyla gezdirin.`}</span>
  </div>
}

export default function GranularPadDemo(props: { values: GranularPadValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

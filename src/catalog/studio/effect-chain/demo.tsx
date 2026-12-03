// Showcase stage for EffectChain: the rack edits a real chain. Audio: a synthesized loop (march/afx/demo) plays
// through effectChain() while the rows change it (Play starts the sound; dynamics rows show their gain reduction).
// Video: a demo scene (march/vfx/demo, drawn in code) through videoFx() in a VideoFx above the rack. Every option
// goes to EffectChain; a changed kind or preset list builds a fresh rack.
import { EffectChain } from "march/components/studio/effect-chain";
import { VideoFx } from "march/components/studio/video-fx";
import { Button } from "march/components/actions/button";
import { play, pause } from "march/icons";
import { VOICE_PRESETS } from "march/afx/presets";
import { compressor } from "march/afx/effects/compressor";
import { delay } from "march/afx/effects/delay";
import { reverb } from "march/afx/effects/reverb";
import "march/afx/effects/chorus";
import "march/afx/effects/distortion";
import "march/afx/effects/telephone";
import "march/afx/effects/radio";
import "march/afx/effects/limiter";
import "march/afx/effects/tremolo";
import { vhs } from "march/vfx/filters/vhs";
import { letterbox } from "march/vfx/filters/letterbox";
import "march/vfx/filters/crt";
import "march/vfx/filters/film-8mm";
import "march/vfx/filters/comic";
import "march/vfx/filters/toon";
import "march/vfx/filters/neon-glow";
import "march/vfx/filters/rain";
import "march/vfx/filters/snow";
import "march/vfx/filters/night-vision";
import "march/vfx/filters/pixel";
import "march/vfx/filters/glitch";
import { demoScene } from "march/vfx/demo";
import { onCleanup } from "march";
import { studioSound } from "../sound.ts";

export const code = `<EffectChain kind="audio" bind:value={$fx} chain={running} presets={VOICE_PRESETS} storageKey="my-presets" />
<EffectChain kind="video" bind:value={$filters} />                  // VideoFx filters={$filters} draws it
<EffectChain bind:value={$fx} ab={false} mix={false} panel={false} />  // a plain ordered list of effects`

export interface EffectChainValues { kind: string; ab: boolean; mix: boolean; bypass: boolean; panel: boolean; add: boolean; presets: boolean; meters: boolean; motion: boolean; readonly: boolean }

const AUDIO_TYPES = ["compressor", "limiter", "reverb", "delay", "chorus", "tremolo", "distortion", "telephone", "radio"];
const VIDEO_TYPES = ["vhs", "crt", "film-8mm", "glitch", "comic", "toon", "neon-glow", "pixel", "night-vision", "rain", "snow", "letterbox"];

function AudioRack(props: { v: EffectChainValues }) {
  let $fx = [compressor({ threshold: -28, ratio: 5, makeup: 4 }), delay({ time: 300, feedback: 0.3 }, { mix: 0.35 }), reverb({ space: "hall" }, { mix: 0.3 })]
  const sound = studioSound(() => $fx)
  const v = props.v
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row" sx={{ gap: 3 }}>
      <Button variant="primary" icon={() => (sound.playing() ? pause : play)} on:click={sound.toggle}>{() => (sound.playing() ? "Durdur" : "Çal")}</Button>
      <span class="m-muted">{() => `Zincir: ${$fx.filter((s) => s.on !== false).map((s) => s.type).join(" → ") || "boş"}`}</span>
    </div>
    <EffectChain kind="audio" bind:value={$fx} chain={sound.chain()} types={AUDIO_TYPES} ab={v.ab} mix={v.mix} bypass={v.bypass} panel={v.panel} add={v.add}
      meters={v.meters} motion={v.motion} readonly={v.readonly} presets={v.presets ? VOICE_PRESETS : undefined} storageKey={v.presets ? "march-site-fx-presets" : undefined}
      labels={{ title: "Efektler", add: "Efekt ekle", presets: "Hazır ayarlar", save: "Hazır ayar olarak kaydet", empty: "Henüz efekt yok. Duymak için bir tane ekleyin.", mix: "Kuru / ıslak", bypass: "Açık" }} />
  </div>
}

function VideoRack(props: { v: EffectChainValues }) {
  let $filters = [vhs({ tracking: 0.25 }), letterbox({ aspect: "2.39" })]
  const canvas = document.createElement("canvas")
  const scene = demoScene(canvas, { scene: "city", width: 640, height: 360 })
  onCleanup(() => scene.stop())
  const v = props.v
  return <div class="sc-col" sx={{ gap: 3 }}>
    <VideoFx source={canvas} filters={() => $filters} ratio="16 / 9" />
    <EffectChain kind="video" bind:value={$filters} types={VIDEO_TYPES} ab={v.ab} mix={v.mix} bypass={v.bypass} panel={v.panel} add={v.add} motion={v.motion} readonly={v.readonly}
      labels={{ title: "Süzgeçler", add: "Süzgeç ekle", empty: "Henüz süzgeç yok. Görmek için bir tane ekleyin.", mix: "Kuru / ıslak", bypass: "Açık" }} />
  </div>
}

export default function EffectChainDemo(props: { values: EffectChainValues }) {
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      return v.kind === "video" ? <VideoRack v={v} /> : <AudioRack v={v} />
    }}
  </div>
}

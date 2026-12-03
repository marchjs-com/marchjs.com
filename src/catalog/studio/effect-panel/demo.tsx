// Showcase stage for EffectPanel: the controls of one effect, built from its definition, editing a step that really
// runs: an audio effect on a synthesized loop (Play) or a video filter on a demo scene (VideoFx). Every option goes to
// EffectPanel; a changed effect builds a fresh step at its defaults.
import { EffectPanel } from "march/components/studio/effect-panel";
import { VideoFx } from "march/components/studio/video-fx";
import { Button } from "march/components/actions/button";
import { play, pause } from "march/icons";
import { onCleanup } from "march";
import { compressor } from "march/afx/effects/compressor";
import { reverb } from "march/afx/effects/reverb";
import { delay } from "march/afx/effects/delay";
import { vhs } from "march/vfx/filters/vhs";
import { chromaKey } from "march/vfx/filters/chroma-key";
import { neonGlow } from "march/vfx/filters/neon-glow";
import { demoScene } from "march/vfx/demo";
import { studioSound } from "../sound.ts";

export const code = `<EffectPanel kind="audio" bind:value={$step} />                       // $step = compressor({ threshold: -20 })
<EffectPanel kind="video" bind:value={$filter} only={["tracking", "noise"]} layout="list" />
<EffectPanel bind:value={$eq} custom={{ bands: (c) => <MyCurve value={c.value()} onChange={c.set} /> }} />`

export interface EffectPanelValues { effect: string; layout: string; reset: boolean; description: boolean; motion: boolean; disabled: boolean }

const MAKERS: Record<string, () => { type: string; params: Record<string, unknown> }> = {
  compressor: () => compressor({ threshold: -30, ratio: 6, makeup: 6 }), reverb: () => reverb(), delay: () => delay(),
  vhs: () => vhs(), "chroma-key": () => chromaKey({ bg: "color", color: "#1c2340" }), "neon-glow": () => neonGlow(),
}
const VIDEO = new Set(["vhs", "chroma-key", "neon-glow"])

function Stage(props: { v: EffectPanelValues }) {
  const v = props.v
  const video = VIDEO.has(v.effect)
  let $step = (MAKERS[v.effect] ?? MAKERS["compressor"]!)()
  const panel = <EffectPanel kind={video ? "video" : "audio"} bind:value={$step} layout={v.layout as "grid" | "list"} reset={v.reset} description={v.description} motion={v.motion} disabled={v.disabled}
    labels={{ reset: "Hepsini sıfırla" }} />
  if (video) {
    const canvas = document.createElement("canvas")
    const scene = demoScene(canvas, { scene: v.effect === "chroma-key" ? "greenscreen" : "city", width: 640, height: 360 })
    onCleanup(() => scene.stop())
    return <div class="sc-col" sx={{ gap: 3 }}><VideoFx source={canvas} filters={() => [$step]} compare ratio="16 / 9" />{panel}</div>
  }
  const sound = studioSound(() => [$step], () => (v.effect === "compressor" ? "drums" : "voice"))
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row" sx={{ gap: 3 }}>
      <Button variant="primary" icon={() => (sound.playing() ? pause : play)} on:click={sound.toggle}>{() => (sound.playing() ? "Durdur" : "Çal")}</Button>
      <span class="m-muted">Değişiklikler çalarken duyulur; bir satıra çift tıklamak onu varsayılana döndürür.</span>
    </div>
    {panel}
  </div>
}

export default function EffectPanelDemo(props: { values: EffectPanelValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

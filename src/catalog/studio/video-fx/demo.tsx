// Showcase stage for VideoFx: the site's own video (public/media/video.webm, synthesized) or a demo scene drawn in
// code (march/vfx/demo), with a look on the GPU. The "flashing" look (strobe) shows the photosensitivity guard: with
// the guard on, a warning slides in and the strobe is softened; turn the guard off to see the difference only when
// flashes do not bother you. Every option goes to VideoFx; a changed source builds a fresh one.
import { VideoFx } from "march/components/studio/video-fx";
import { appUrl } from "march/base";
import { onCleanup } from "march";
import { vhs } from "march/vfx/filters/vhs";
import { film8mm } from "march/vfx/filters/film-8mm";
import { comic } from "march/vfx/filters/comic";
import { neonGlow } from "march/vfx/filters/neon-glow";
import { rain } from "march/vfx/filters/rain";
import { letterbox } from "march/vfx/filters/letterbox";
import { strobe } from "march/vfx/filters/strobe";
import { chromaKey } from "march/vfx/filters/chroma-key";
import { demoScene, type DemoSceneId } from "march/vfx/demo";
import type { VideoFilter } from "march/vfx";

export const code = `<VideoFx src="/media/clip.webm" filters={[vhs()]} compare />
<VideoFx source={player.video} filters={() => $filters} controls={false} />   // over a VideoPlayer
<VideoFx source={camera} filters={[chromaKey({ bg: "input" })]} inputs={{ background: beach }} />`

export interface VideoFxValues { source: string; look: string; compare: boolean; guard: boolean; stats: boolean; fit: string; quality: string; controls: boolean; motion: boolean }

export const LOOKS: Record<string, () => VideoFilter[]> = {
  vhs: () => [vhs({ tracking: 0.3 })],
  film: () => [film8mm(), letterbox({ aspect: "2.39" })],
  comic: () => [comic()],
  neon: () => [neonGlow({ palette: "rainbow", cycle: true })],
  rain: () => [rain({ amount: 0.7 })],
  key: () => [chromaKey({ bg: "blur" })],
  strobe: () => [strobe({ rate: 10 })],
}

function Stage(props: { v: VideoFxValues }) {
  const v = props.v
  const filters = (LOOKS[v.look] ?? LOOKS["vhs"]!)()
  const quality = v.quality === "auto" ? "auto" : Number(v.quality)
  const labels = { before: "Önce", after: "Sonra", play: "Oynat", pause: "Duraklat", label: "Süzgeçli video" }
  if (v.source === "video") {
    return <VideoFx src={appUrl("media/video.webm")} filters={filters} compare={v.compare} guard={v.guard} stats={v.stats} fit={v.fit as "contain" | "cover"}
      quality={quality} controls={v.controls} motion={v.motion} labels={labels} ratio="16 / 9" />
  }
  const canvas = document.createElement("canvas")
  const scene = demoScene(canvas, { scene: v.source as DemoSceneId, width: 640, height: 360 })
  onCleanup(() => scene.stop())
  return <VideoFx source={canvas} filters={filters} compare={v.compare} guard={v.guard} stats={v.stats} fit={v.fit as "contain" | "cover"}
    quality={quality} controls={v.controls} motion={v.motion} labels={labels} ratio="16 / 9" />
}

export default function VideoFxDemo(props: { values: VideoFxValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

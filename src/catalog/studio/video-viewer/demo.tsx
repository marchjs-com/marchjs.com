// Showcase stage for VideoViewer: a march/studio project made in code (the site's video.webm in three scenes, a title
// over it and a lower third) shown at the playhead on the program monitor. The look option puts a march/vfx filter
// on the scenes as clip effects: vfxEffects() draws them on the GPU (without WebGL2 the plain frame shows). The
// monitor has its own keys (Space, J / K / L, arrows, Home / End, F). Every option goes to VideoViewer; a changed
// option builds a fresh project.
import { VideoViewer, type GuideMode } from "march/components/studio/video-viewer";
import { appUrl } from "march/base";
import { onCleanup } from "march";
import { studio, transport, emptyProject, addTrack, addClip, type EffectRef } from "march/studio/core";
import { vfxEffects } from "march/studio/vfx";
import "march/vfx/filters/vhs";
import "march/vfx/filters/comic";
import "march/vfx/filters/film-8mm";

export const code = `const s = studio(project), tp = transport({ duration: () => s.duration() })
<VideoViewer studio={s} transport={tp} effects={vfxEffects()} aspect="9:16" guideMode="safe" />
<VideoViewer studio={s} controls={false} timecode={false} overlay={(api) => <TrackingBoxes api={api} />} />`

export interface VideoViewerValues {
  look: string; aspect: string; guideMode: string; scale: string; proxy: boolean; controls: boolean; timecode: boolean; guides: boolean;
  quality: boolean; zoom: boolean; loop: boolean; fullscreen: boolean; idle: number; background: string; motion: boolean
}

// the clip effects of each look: EffectRefs whose id is a march/vfx filter type (imported above to register it)
const LOOK: Record<string, EffectRef[] | undefined> = { none: undefined, vhs: [{ id: "vhs" }], comic: [{ id: "comic" }], film: [{ id: "film-8mm" }] }

export function viewerProject(look: string) {
  let p = emptyProject({ name: "Bir gün", fps: 30, width: 1280, height: 720 })
  p = addTrack(p, { id: "t", kind: "text", name: "Yazılar" })
  p = addTrack(p, { id: "v", kind: "video", name: "Video" })
  const names = ["Gün doğumu", "Öğle", "Gece"]
  names.forEach((name, i) => { p = addClip(p, { track: "v", start: i * 4, in: i * 4, out: i * 4 + 4, sourceDuration: 12, src: appUrl("media/video.webm"), name, effects: LOOK[look] }) })
  p = addClip(p, { track: "t", start: 0.3, in: 0, out: 3.2, text: "Bir gün, üç sahne", style: { size: 64, anchor: "center", shadow: true } })
  p = addClip(p, { track: "t", start: 4.5, in: 0, out: 6.5, text: "Kamera: March", style: { size: 30, anchor: "bottom", align: "start", x: -380, background: "rgba(0,0,0,.55)" } })
  return p
}

function Stage(props: { v: VideoViewerValues }) {
  const v = props.v
  const s = studio(viewerProject(v.look))
  const tp = transport({ duration: () => s.duration() })
  const fx = vfxEffects({ quality: 0.75 })
  onCleanup(() => { tp.dispose(); fx.dispose() })
  const aspect = v.aspect === "project" ? undefined : v.aspect
  const scale = v.scale === "1" ? 1 : "fit"
  return <VideoViewer studio={s} transport={tp} effects={fx} aspect={aspect} guideMode={v.guideMode as GuideMode} scale={scale} proxy={v.proxy}
    controls={v.controls} timecode={v.timecode} guides={v.guides} quality={v.quality} zoom={v.zoom} loop={v.loop} fullscreen={v.fullscreen}
    idle={v.idle} background={v.background} motion={v.motion} />
}

export default function VideoViewerDemo(props: { values: VideoViewerValues }) {
  return <div class="sc-col" style={{ maxWidth: "760px" }}>{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

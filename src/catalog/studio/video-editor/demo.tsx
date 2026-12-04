// Showcase stage for VideoEditor: a short travel video made in code from the site's own media. The bin holds the
// video, the song and a picture (press a tile to add it at the playhead, or drag it onto a lane); the timeline has a
// title, the three scenes of video.webm (the middle one with a VHS look) and melody.wav. The Effects panel lists the
// march/vfx filters imported here (vfxEffectList) and vfxEffects() draws them on the monitor. Export opens its dialog
// (no encoder is given here, so it explains that). Every option goes to VideoEditor; a changed option builds a fresh
// editor.
import { VideoEditor } from "march/components/studio/video-editor";
import { appUrl } from "march/base";
import { onCleanup } from "march";
import { studio, emptyProject, addTrack, addClip, addMedia, addMarker } from "march/studio/core";
import { vfxEffects, vfxEffectList } from "march/studio/vfx";
import "march/vfx/filters/vhs";
import "march/vfx/filters/comic";
import "march/vfx/filters/film-8mm";
import "march/vfx/filters/neon-glow";

export const code = `<VideoEditor project={trip} effects={{ list: vfxEffectList, render: vfxEffects() }} encoder={webCodecsEncoder}
  onExport={(file) => upload(file)} />
<VideoEditor studio={s} topBar={false} effects={false} panel="text" panels={[{ id: "stickers", label: "Çıkartmalar", content: (api) => <Stickers api={api} /> }]} />`

export interface VideoEditorValues {
  shape: string; panel: string; effects: boolean; split: number; compactWidth: number; ripple: boolean; topBar: boolean; media: boolean;
  text: boolean; inspector: boolean; export: boolean; aspect: boolean; versions: boolean; file: boolean; motion: boolean
}

export function editorProject(shape: string) {
  const tall = shape === "9:16"
  let p = emptyProject({ name: "Hafta sonu kaçamağı", fps: 30, width: tall ? 720 : 1280, height: tall ? 1280 : 720 })
  p = addMedia(p, { id: "m-video", src: appUrl("media/video.webm"), kind: "video", duration: 12, width: 640, height: 360, name: "Gün boyu", meta: { thumbnail: appUrl("media/cover-2.jpg") } })
  p = addMedia(p, { id: "m-song", src: appUrl("media/melody.wav"), kind: "audio", duration: 21, name: "Melodi" })
  p = addMedia(p, { id: "m-pic", src: appUrl("media/cover-1.jpg"), kind: "image", name: "Kapak" })
  p = addTrack(p, { id: "tx", kind: "text", name: "Yazılar" })
  p = addTrack(p, { id: "v", kind: "video", name: "Video" })
  p = addTrack(p, { id: "a", kind: "audio", name: "Müzik" })
  const scenes = ["Sabah", "Öğle", "Gece"]
  scenes.forEach((name, i) => {
    p = addClip(p, { track: "v", start: i * 4, in: i * 4, out: i * 4 + 4, sourceDuration: 12, source: { media: "m-video" }, name, effects: i === 1 ? [{ id: "vhs" }] : undefined })
  })
  p = addClip(p, { track: "tx", start: 0.3, in: 0, out: 3, text: "Hafta sonu kaçamağı", style: { size: tall ? 72 : 60, shadow: true } })
  p = addClip(p, { track: "a", start: 0, in: 0, out: 12, sourceDuration: 21, source: { media: "m-song" }, name: "Melodi", fadeOut: { length: 2 } })
  return addMarker(p, { time: 4, label: "Öğle" })
}

function Stage(props: { v: VideoEditorValues }) {
  const v = props.v
  const s = studio(editorProject(v.shape))
  const fx = vfxEffects({ quality: 0.75 })
  onCleanup(() => fx.dispose())
  const effects = v.effects ? { list: vfxEffectList, render: fx } : false
  return <VideoEditor studio={s} effects={effects} panel={v.panel} split={v.split} compactWidth={v.compactWidth} ripple={v.ripple}
    topBar={v.topBar} media={v.media} text={v.text} inspector={v.inspector} export={v.export} aspect={v.aspect} versions={v.versions}
    file={v.file} motion={v.motion} />
}

export default function VideoEditorDemo(props: { values: VideoEditorValues }) {
  return <div class="sc-col">{() => { const v = { ...props.values }; return <Stage v={v} /> }}</div>
}

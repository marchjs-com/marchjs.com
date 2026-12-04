// Showcase stage for StoryCamera: the 9:16 story camera on the drawn stand-in (no camera asked). Tap the shutter for a
// photo, hold it for a video in clips, swipe the picture for filters; the review loops the take. Every option rebuilds it.
import { StoryCamera } from "march/components/capture/story-camera"

export const code = `<StoryCamera source="camera" tracks={songs} onSave={(file, meta) => upload(file, meta)} onEdit={(file, meta) => openEditor(file, meta)} onClose={close} />`

export interface StoryCameraValues { maxDuration: number; segments: boolean; modes: string; timer: number; flipButton: boolean; flashButton: boolean; zoomControl: boolean; filterName: boolean; filterDots: boolean; hint: boolean; music: boolean; motion: boolean }

const TRACKS = [
  { id: "a", title: "Birlikte söyle", artist: "HADİ", src: "/media/melody.wav", cover: "/media/cover-1.jpg" },
  { id: "b", title: "Mavi dalga", artist: "HADİ", src: "/media/track-a.wav", cover: "/media/cover-2.jpg" },
]

export default function StoryCameraDemo(props: { values: StoryCameraValues }) {
  let $said = "Fotoğraf için dokunun, video için basılı tutun."
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <StoryCamera source="demo" fullBleed={false} maxDuration={v.maxDuration} segments={v.segments} modes={v.modes === "all" ? undefined : v.modes === "hold" ? ["hold"] : ["hold", "photo"]}
        timer={v.timer || false} flipButton={v.flipButton} flashButton={v.flashButton} zoomControl={v.zoomControl} filterName={v.filterName} filterDots={v.filterDots}
        hint={v.hint} tracks={v.music ? TRACKS : undefined} motion={v.motion ? undefined : false}
        onSave={(f: Blob, m: { kind: string }) => { $said = `${m.kind === "video" ? "Video" : "Fotoğraf"} kaydedildi (${Math.round(f.size / 1024)} KB).` }} />
    }}
    <p class="sc-strip-label" aria-live="polite">{() => $said}</p>
  </div>
}

import { definePlayground } from "../../spec.ts";
import { appUrl } from "march/base";
import { studio, emptyProject, addTrack, addClip, addMarker } from "march/studio/core";
import type { MediaTimelineValues } from "./demo.tsx";

// The project MarchIDE's bare component gets (studio is required): the same shape as the card's, without peaks.
const sample = (kind: unknown) => {
  let p = emptyProject({ name: "Gün boyu", fps: 30, width: 1280, height: 720, bpm: 120 })
  if (kind === "music") {
    p = addTrack(p, { id: "a", kind: "audio", name: "Melodi" })
    p = addClip(p, { track: "a", start: 0, in: 0, out: 8, sourceDuration: 21, src: appUrl("media/melody.wav"), name: "Giriş" })
    p = addClip(p, { track: "a", start: 8, in: 12, out: 21, sourceDuration: 21, src: appUrl("media/melody.wav"), name: "Nakarat" })
    return studio(addMarker(p, { time: 8, label: "Nakarat" }))
  }
  p = addTrack(p, { id: "t", kind: "text", name: "Yazılar" })
  p = addTrack(p, { id: "v", kind: "video", name: "Video" })
  p = addClip(p, { track: "t", start: 0.5, in: 0, out: 3, text: "Bir gün, üç sahne" })
  for (let i = 0; i < 3; i++) p = addClip(p, { track: "v", start: i * 4, in: i * 4, out: i * 4 + 4, sourceDuration: 12, src: appUrl("media/video.webm"), name: `Sahne ${i + 1}` })
  return studio(addMarker(p, { time: 6, label: "Vuruş" }))
}

// every option writes a prop of MediaTimeline (project: the studio it draws); renderClip, renderLane, trackHeader,
// toolbarStart / End, keymap, motions, labels, snapThreshold, min / maxZoom and the events are shown in MarchIDE's
// MediaTimelineLab
export default definePlayground<MediaTimelineValues>({
  options: [
    { key: "project", label: "Proje (studio)", default: "film", kind: "segmented", prop: "studio",
      options: [{ value: "film", label: "film: yazı, video, müzik" }, { value: "music", label: "yalnız müzik" }],
      toCode: () => "{s}", toProp: (x) => sample(x) },
    { key: "tool", label: "Araç (tool)", default: "select", kind: "segmented",
      options: [{ value: "select", label: "seç" }, { value: "blade", label: "bıçak" }, { value: "roll", label: "kesme kaydır" }, { value: "slip", label: "içerik kaydır" }, { value: "slide", label: "klip kaydır" }, { value: "hand", label: "el" }] },
    { key: "zoom", label: "Yakınlaştırma, px/sn (zoom)", default: 60, min: 10, max: 300, step: 5 },
    { key: "snap", label: "Mıknatıslı yapışma (snap)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "trackHeight", label: "İz yüksekliği, px (trackHeight)", default: 56, min: 36, max: 110, step: 2 },
    { key: "follow", label: "Oynarken oynatma başını izle (follow)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "fadeCurve", label: "Sürüklenen ses geçişinin eğrisi (fadeCurve)", default: "equal-power", kind: "segmented",
      options: [{ value: "equal-power", label: "eşit güç" }, { value: "linear", label: "doğrusal" }, { value: "s-curve", label: "S eğrisi" }, { value: "exp", label: "üstel" }] },
    { key: "ruler", label: "Cetvel (ruler)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "headers", label: "İz başlıkları (headers)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "markers", label: "İşaret şeridi (markers)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "toolbar", label: "Araç çubuğu (toolbar)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "playhead", label: "Oynatma başı çizgisi (playhead)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "thumbnails", label: "Video film şeridi (thumbnails)", default: true, toCode: { true: "{(c) => frames(c)}", false: null },
      toProp: (x) => (x ? () => [appUrl("media/cover-1.jpg"), appUrl("media/cover-2.jpg")] : undefined) },
    { key: "badges", label: "Klip rozetleri (clipBadges)", default: false, prop: "clipBadges", toCode: { true: "{(c) => <Badge size=\"xs\">HD</Badge>}", false: null },
      toProp: () => undefined },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { transport: "{tp}" } },
});

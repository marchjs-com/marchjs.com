import { definePlayground } from "../../spec.ts";
import { appUrl } from "march/base";
import { studio, emptyProject, addTrack, addClip } from "march/studio/core";
import type { VideoViewerValues } from "./demo.tsx";

// The project MarchIDE's bare component gets (studio is required): the site's video in three scenes and a title; the
// look is written on the clips as effects (the card's demo runs them with vfxEffects()).
const sample = (look: unknown) => {
  const fx = look === "none" ? undefined : [{ id: look === "film" ? "film-8mm" : String(look) }]
  let p = emptyProject({ name: "Bir gün", fps: 30, width: 1280, height: 720 })
  p = addTrack(p, { id: "t", kind: "text" })
  p = addTrack(p, { id: "v", kind: "video" })
  for (let i = 0; i < 3; i++) p = addClip(p, { track: "v", start: i * 4, in: i * 4, out: i * 4 + 4, sourceDuration: 12, src: appUrl("media/video.webm"), effects: fx })
  return studio(addClip(p, { track: "t", start: 0.3, in: 0, out: 3.2, text: "Bir gün, üç sahne", style: { size: 64, shadow: true } }))
}

// every option writes a prop of VideoViewer (look: the studio's clip effects, drawn by effects={vfxEffects()});
// overlay, pool, onReady, the change events and labels are shown in MarchIDE's VideoViewerLab
export default definePlayground<VideoViewerValues>({
  options: [
    { key: "look", label: "Klip efekti (studio, effects)", default: "none", kind: "chips", prop: "studio",
      options: [{ value: "none", label: "yok" }, { value: "vhs", label: "VHS" }, { value: "comic", label: "çizgi roman" }, { value: "film", label: "8 mm film" }],
      toCode: () => "{s}", toProp: (x) => sample(x) },
    { key: "aspect", label: "Sahne oranı (aspect)", default: "project", kind: "segmented",
      options: [{ value: "project", label: "projeninki" }, { value: "16:9", label: "16:9" }, { value: "9:16", label: "9:16" }, { value: "1:1", label: "1:1" }, { value: "2.39", label: "sinema" }],
      toCode: { project: null, "16:9": '"16:9"', "9:16": '"9:16"', "1:1": '"1:1"', "2.39": "{2.39}" }, toProp: (x) => (x === "project" ? undefined : x === "2.39" ? 2.39 : x) },
    { key: "guideMode", label: "Kılavuzlar (guideMode)", default: "none", kind: "segmented",
      options: [{ value: "none", label: "yok" }, { value: "safe", label: "güvenli alan" }, { value: "thirds", label: "üçte bir" }, { value: "both", label: "ikisi" }] },
    { key: "scale", label: "Ölçek (scale)", default: "fit", kind: "segmented", options: [{ value: "fit", label: "sığdır" }, { value: "1", label: "%100" }],
      toCode: { fit: null, "1": "{1}" }, toProp: (x) => (x === "1" ? 1 : "fit") },
    { key: "proxy", label: "Vekil oynatma (proxy)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "controls", label: "Denetim çubuğu (controls)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "timecode", label: "Zaman kodu (timecode)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "guides", label: "Kılavuz düğmesi (guides)", default: true, visibleWhen: (v) => v.controls, toCode: { true: null, false: "{false}" } },
    { key: "quality", label: "Kalite düğmesi (quality)", default: true, visibleWhen: (v) => v.controls, toCode: { true: null, false: "{false}" } },
    { key: "zoom", label: "Yakınlaştırma düğmesi (zoom)", default: true, visibleWhen: (v) => v.controls, toCode: { true: null, false: "{false}" } },
    { key: "loop", label: "Döngü düğmesi (loop)", default: true, visibleWhen: (v) => v.controls, toCode: { true: null, false: "{false}" } },
    { key: "fullscreen", label: "Tam ekran düğmesi (fullscreen)", default: true, visibleWhen: (v) => v.controls, toCode: { true: null, false: "{false}" } },
    { key: "idle", label: "Oynarken denetimleri gizle, ms (idle; 0: hiç)", default: 2600, min: 0, max: 6000, step: 200, visibleWhen: (v) => v.controls },
    { key: "background", label: "Arka plan (background)", default: "#000000", kind: "segmented",
      options: [{ value: "#000000", label: "siyah" }, { value: "#14182b", label: "gece mavisi" }, { value: "#3a3a3a", label: "gri" }] },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { transport: "{tp}", effects: "{vfxEffects()}" } },
});

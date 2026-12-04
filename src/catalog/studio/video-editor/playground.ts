import { definePlayground } from "../../spec.ts";
import { appUrl } from "march/base";
import { emptyProject, addTrack, addClip, addMedia } from "march/studio/core";
import type { VideoEditorValues } from "./demo.tsx";

// The project MarchIDE's bare component starts with: the site's video in the bin and on the timeline, a title.
const sample = (shape: unknown) => {
  const tall = shape === "9:16"
  let p = emptyProject({ name: "Hafta sonu kaçamağı", fps: 30, width: tall ? 720 : 1280, height: tall ? 1280 : 720 })
  p = addMedia(p, { id: "m-video", src: appUrl("media/video.webm"), kind: "video", duration: 12, name: "Gün boyu" })
  p = addTrack(p, { id: "tx", kind: "text" })
  p = addTrack(p, { id: "v", kind: "video" })
  p = addTrack(p, { id: "a", kind: "audio" })
  p = addClip(p, { track: "v", start: 0, in: 0, out: 12, sourceDuration: 12, source: { media: "m-video" }, name: "Gün boyu" })
  return addClip(p, { track: "tx", start: 0.3, in: 0, out: 3, text: "Hafta sonu kaçamağı", style: { shadow: true } })
}

// every option writes a prop of VideoEditor (shape: the project it starts with); files, library, encoder / recorder /
// audio, reframe, textPresets, formats, panels, topStart / End, viewerProps, timelineProps, keymap, labels, motions
// and the events are shown in MarchIDE's VideoEditorLab
export default definePlayground<VideoEditorValues>({
  options: [
    { key: "shape", label: "Başlangıç projesi (project)", default: "16:9", kind: "segmented", prop: "project",
      options: [{ value: "16:9", label: "yatay 16:9" }, { value: "9:16", label: "dikey 9:16" }], toCode: () => "{trip}", toProp: (x) => sample(x) },
    { key: "panel", label: "İlk yan panel (panel)", default: "media", kind: "segmented",
      options: [{ value: "media", label: "medya" }, { value: "text", label: "metin" }, { value: "inspector", label: "denetçi" }, { value: "effects", label: "efektler" }] },
    { key: "effects", label: "Efektler paneli (effects)", default: true, toCode: { true: "{{ list: vfxEffectList, render: vfxEffects() }}", false: null },
      toProp: () => undefined },
    { key: "split", label: "Monitörün payı (split)", default: 0.56, min: 0.3, max: 0.8, step: 0.02 },
    { key: "compactWidth", label: "Alt sayfa genişliği, px (compactWidth)", default: 560, min: 360, max: 1400, step: 20 },
    { key: "ripple", label: "Hız değişince sonrakileri kaydır (ripple)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "topBar", label: "Üst çubuk (topBar)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "media", label: "Medya paneli (media)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "text", label: "Metin paneli (text)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "inspector", label: "Denetçi paneli (inspector)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "export", label: "Dışa aktar (export)", default: true, visibleWhen: (v) => v.topBar, toCode: { true: null, false: "{false}" } },
    { key: "aspect", label: "En-boy düğmesi (aspect)", default: true, visibleWhen: (v) => v.topBar, toCode: { true: null, false: "{false}" } },
    { key: "versions", label: "Sürümler menüsü (versions)", default: true, visibleWhen: (v) => v.topBar, toCode: { true: null, false: "{false}" } },
    { key: "file", label: "Proje dosyası menüsü (file)", default: true, visibleWhen: (v) => v.topBar, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

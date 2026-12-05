import { definePlayground } from "../../spec.ts";

interface Values { fps: number; mode: string; trigger: string; scale: number }

export default definePlayground<Values>({
  stage: "center",
  options: [
    // src, frameWidth, frameHeight and frames are required: the IDE's bare component plays the site's thumbnail sheet
    { key: "fps", label: "Kare hızı (fps)", default: 6, min: 1, max: 24, step: 1, toCode: (v) => `{${v}}`,
      toProps: (v) => ({ fps: v, src: "media/video-thumbs.jpg", frameWidth: 160, frameHeight: 90, frames: 12, columns: 4 }) },
    { key: "mode", label: "Kip (mode)", default: "loop", options: [{ value: "loop", label: "döngü" }, { value: "pingpong", label: "ileri-geri" }, { value: "once", label: "bir kez" }], toCode: { loop: null } },
    { key: "trigger", label: "Ne zaman (trigger)", default: "visible", options: [{ value: "visible", label: "ekrandayken" }, { value: "hover", label: "üzerine gelince" }], toCode: { visible: null } },
    { key: "scale", label: "Ölçek (scale)", default: 1.5, min: 0.5, max: 2.5, step: 0.25, unit: "×", toCode: (v) => (v === 1 ? null : `{${v}}`) },
  ],
  code: { props: { src: "\"/sheet.jpg\"", frameWidth: "{160}", frameHeight: "{90}", frames: "{12}", columns: "{4}" } },
});

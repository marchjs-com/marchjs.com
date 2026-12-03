import { definePlayground } from "../../spec.ts";
import { appUrl } from "march/base";
import { vhs } from "march/vfx/filters/vhs";
import { film8mm } from "march/vfx/filters/film-8mm";
import { comic } from "march/vfx/filters/comic";
import { neonGlow } from "march/vfx/filters/neon-glow";
import { rain } from "march/vfx/filters/rain";
import { letterbox } from "march/vfx/filters/letterbox";
import { strobe } from "march/vfx/filters/strobe";
import { chromaKey } from "march/vfx/filters/chroma-key";
import type { VideoFxValues } from "./demo.tsx";

const LOOK: Record<string, () => unknown[]> = {
  vhs: () => [vhs({ tracking: 0.3 })], film: () => [film8mm(), letterbox({ aspect: "2.39" })], comic: () => [comic()], neon: () => [neonGlow({ palette: "rainbow", cycle: true })],
  rain: () => [rain({ amount: 0.7 })], key: () => [chromaKey({ bg: "blur" })], strobe: () => [strobe({ rate: 10 })],
};

const LOOK_CODE: Record<string, string> = {
  vhs: "{[vhs({ tracking: 0.3 })]}", film: '{[film8mm(), letterbox({ aspect: "2.39" })]}', comic: "{[comic()]}", neon: '{[neonGlow({ palette: "rainbow", cycle: true })]}',
  rain: "{[rain({ amount: 0.7 })]}", key: '{[chromaKey({ bg: "blur" })]}', strobe: "{[strobe({ rate: 10 })]}",
};

// every option writes a prop of VideoFx (source: its own video file or a canvas drawn in code); inputs, time, capture,
// onReady / onStats / onFlash / onError and labels are shown in MarchIDE's VideoFxLab
export default definePlayground<VideoFxValues>({
  options: [
    { key: "source", label: "Kaynak (src / source)", default: "video", kind: "segmented",
      options: [{ value: "video", label: "video dosyası" }, { value: "city", label: "şehir (çizim)" }, { value: "portrait", label: "portre" }, { value: "greenscreen", label: "yeşil perde" }],
      toCode: { video: { src: '"/media/video.webm"' }, city: { source: "{canvas}" }, portrait: { source: "{canvas}" }, greenscreen: { source: "{canvas}" } }, toProps: () => ({ src: appUrl("media/video.webm") }) },
    { key: "look", label: "Görünüm (filters)", default: "vhs", kind: "chips", prop: "filters",
      options: [{ value: "vhs", label: "VHS" }, { value: "film", label: "8 mm film" }, { value: "comic", label: "çizgi roman" }, { value: "neon", label: "neon" }, { value: "rain", label: "yağmur" }, { value: "key", label: "renk anahtarı" }, { value: "strobe", label: "stroboskop (yanıp söner)" }],
      toCode: LOOK_CODE, toProp: (x) => (LOOK[String(x)] ?? LOOK["vhs"]!)() },
    { key: "compare", label: "Önce / sonra (compare)", default: true, toCode: { true: "", false: null } },
    { key: "guard", label: "Işığa duyarlılık koruması (guard)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "stats", label: "Kare hızı rozeti (stats)", default: false },
    { key: "fit", label: "Sığdırma (fit)", default: "contain", kind: "segmented", options: [{ value: "contain", label: "içine sığdır" }, { value: "cover", label: "kapla" }] },
    { key: "quality", label: "Çizim ölçeği (quality)", default: "auto", kind: "segmented", options: [{ value: "auto", label: "otomatik" }, { value: "1", label: "1" }, { value: "0.5", label: "0,5" }, { value: "0.25", label: "0,25" }],
      toCode: { auto: null, "1": "{1}", "0.5": "{0.5}", "0.25": "{0.25}" }, toProp: (x) => (x === "auto" ? "auto" : Number(x)) },
    { key: "controls", label: "Oynat düğmesi (controls)", default: true, visibleWhen: (v) => v.source === "video", toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

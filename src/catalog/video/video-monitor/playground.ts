import { definePlayground } from "../../spec.ts";
import { appUrl } from "march/base";
import type { VideoMonitorValues } from "./demo.tsx";

const off = (key: keyof VideoMonitorValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of VideoMonitor; MarchIDE's bare component plays the site's clip
export default definePlayground<VideoMonitorValues>({
  options: [
    { key: "guides", label: "Kılavuzlar (guides)", default: "none", kind: "segmented",
      options: [{ value: "none", label: "yok" }, { value: "safe", label: "güvenli alan" }, { value: "thirds", label: "üçte bir" }, { value: "center", label: "merkez" }],
      toCode: { none: null }, toProps: (v) => ({ src: appUrl("media/video.webm"), fps: 25, muted: true, guides: v === "none" ? false : v }) },
    off("timecode", "Zaman kodu (timecode)"),
    off("markBar", "İşaret çubuğu (markBar)"),
    { key: "transport", label: "Oynatma çubuğu (transport)", default: "all", kind: "segmented",
      options: [{ value: "all", label: "hepsi" }, { value: "play", label: "oynat + adım" }, { value: "none", label: "yok" }],
      toCode: { all: null, play: `{["step", "play", "loop"]}`, none: "{false}" }, toProp: (v) => (v === "all" ? true : v === "none" ? false : ["step", "play", "loop"]) },
    off("shuttle", "Shuttle (shuttle)"),
    off("rateBadge", "Hız rozeti (rateBadge)"),
    { key: "loop", label: "Döngü (loop)", default: false },
    { key: "markers", label: "İşaretçiler (markers)", default: true, toCode: { true: `{[{ at: 4, label: "Öğle" }, { at: 8, label: "Gece" }]}`, false: null },
      toProp: (v) => (v ? [{ at: 4, label: "Öğle" }, { at: 8, label: "Gece" }] : undefined) },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    off("motion", "Hareket (motion)"),
  ],
});

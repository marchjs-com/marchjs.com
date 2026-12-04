import { definePlayground } from "../../spec.ts";
import type { ScreenRecorderValues } from "./demo.tsx";

export default definePlayground<ScreenRecorderValues>({
  options: [
    { key: "what", label: "Ne kaydedilir (what)", default: "screen-camera", options: [{ value: "screen", label: "ekran" }, { value: "screen-camera", label: "ekran + kamera" }, { value: "camera", label: "kamera" }],
      toCode: { "screen-camera": null }, toProps: (v) => ({ screen: "demo", camera: "demo", what: v }) },
    { key: "corner", label: "Balonun köşesi (corner)", default: "bottom-end", visibleWhen: (v) => v.what === "screen-camera",
      options: [{ value: "top-start", label: "üst baş" }, { value: "top-end", label: "üst son" }, { value: "bottom-start", label: "alt baş" }, { value: "bottom-end", label: "alt son" }], toCode: { "bottom-end": null } },
    { key: "shape", label: "Balon şekli (shape)", default: "circle", visibleWhen: (v) => v.what === "screen-camera", options: [{ value: "circle", label: "daire" }, { value: "rounded", label: "yuvarlak köşe" }], toCode: { circle: null } },
    { key: "bubbleSize", label: "Balon boyutu (bubbleSize)", default: 20, min: 10, max: 40, step: 2, unit: "%", visibleWhen: (v) => v.what === "screen-camera", toProp: (v) => (v as number) / 100, toCode: (v) => (v === 20 ? null : `{${(v as number) / 100}}`) },
    { key: "countdown", label: "Geri sayım (countdown)", default: 3, options: [{ value: 0, label: "yok" }, { value: 3, label: "3 sn" }, { value: 5, label: "5 sn" }], toCode: (v) => (v === 3 ? null : `{${v}}`) },
    { key: "mic", label: "Mikrofon (mic)", default: false, toCode: { true: null, false: "{false}" } },
    { key: "options", label: "Kurulum seçenekleri (options)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "download", label: "İndir bağlantısı (download)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "save", label: "Kaydet düğmesi (onSave)", default: true, prop: "onSave", toCode: { true: "{(file) => upload(file)}", false: null }, toProp: (v) => (v ? () => {} : undefined) },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

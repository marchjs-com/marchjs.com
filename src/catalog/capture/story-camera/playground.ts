import { definePlayground } from "../../spec.ts";
import type { StoryCameraValues } from "./demo.tsx";

export default definePlayground<StoryCameraValues>({
  options: [
    { key: "maxDuration", label: "En uzun video (maxDuration)", default: 15, min: 5, max: 60, step: 5, unit: "sn", toCode: (v) => (v === 15 ? null : `{${v}}`), toProps: (v) => ({ source: "demo", maxDuration: v }) },
    { key: "segments", label: "Klip klip (segments)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "modes", label: "Kipler (modes)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "two", label: "hikâye + fotoğraf" }, { value: "hold", label: "yalnız hikâye" }],
      toProp: (v) => (v === "all" ? undefined : v === "hold" ? ["hold"] : ["hold", "photo"]), toCode: { all: null, two: '{["hold", "photo"]}', hold: '{["hold"]}' } },
    { key: "timer", label: "Zamanlayıcı (timer)", default: 3, options: [{ value: 0, label: "yok" }, { value: 3, label: "3 sn" }, { value: 10, label: "10 sn" }], toProp: (v) => (v || false), toCode: (v) => (v === 3 ? null : v ? `{${v}}` : "{false}") },
    { key: "music", label: "Müzik (tracks)", default: true, prop: "tracks", toCode: { true: "{songs}", false: null }, toProp: (v) => (v ? [{ id: "a", title: "Birlikte söyle", artist: "HADİ" }] : undefined) },
    { key: "flipButton", label: "Çevir düğmesi (flipButton)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "flashButton", label: "Flaş düğmesi (flashButton)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "zoomControl", label: "Yakınlaştırma (zoomControl)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "filterName", label: "Süzgeç adı (filterName)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "filterDots", label: "Süzgeç noktaları (filterDots)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "hint", label: "İpucu (hint)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

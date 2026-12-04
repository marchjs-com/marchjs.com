import { definePlayground } from "../../spec.ts";

interface Values { filter: string; best: string; prefer: string; columns: string; copy: boolean; refresh: boolean; codecStrings: boolean; motion: boolean; picker: boolean }

export default definePlayground<Values>({
  options: [
    { key: "filter", label: "Kodekler (filter)", default: "all", options: [{ value: "all", label: "tümü" }, { value: "video", label: "video" }, { value: "audio", label: "ses" }], toCode: { all: null } },
    { key: "picker", label: "Video / ses seçici (picker)", default: true, toCode: { true: null } },
    { key: "columns", label: "Sütunlar (columns)", default: "all", options: [{ value: "all", label: "dördü" }, { value: "playback", label: "oynatma, çözme" }, { value: "making", label: "kodlama, kayıt" }],
      toProp: (v) => (v === "all" ? undefined : v === "playback" ? ["play", "decode"] : ["encode", "record"]), toCode: { all: null, playback: `{["play", "decode"]}`, making: `{["encode", "record"]}` } },
    { key: "best", label: "En iyi şeridi (best)", default: "encode", options: [{ value: "encode", label: "kodlama" }, { value: "record", label: "kayıt" }, { value: "play", label: "oynatma" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { encode: null, off: "{false}" } },
    { key: "prefer", label: "Öncelik (prefer)", default: "size", options: [{ value: "size", label: "en küçük dosya" }, { value: "compat", label: "en geniş uyum (H.264)" }],
      visibleWhen: (v) => v.best !== "off", toProp: (v) => (v === "compat" ? ["h264"] : undefined), toCode: { size: null, compat: `{["h264"]}` } },
    { key: "codecStrings", label: "Kodek dizeleri (codecStrings)", default: true, toCode: { true: null } },
    { key: "copy", label: "Raporu kopyala (copy)", default: true, toCode: { true: null } },
    { key: "refresh", label: "Yeniden denetle (refresh)", default: true, toCode: { true: null } },
    { key: "motion", label: "Hücreler belirsin (motion)", default: true, toCode: { true: null } },
  ],
});

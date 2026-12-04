import { definePlayground } from "../../spec.ts";

interface Values { variant: string; placement: string; concurrency: number; summary: boolean; actions: string; thumbs: boolean; rowMotion: string; title: string; slow: boolean }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "list", options: [{ value: "list", label: "liste" }, { value: "compact", label: "sıkı" }, { value: "floating", label: "köşede yüzen" }] },
    { key: "placement", label: "Köşe (placement)", default: "bottom-end", visibleWhen: (v) => v.variant === "floating",
      options: [{ value: "bottom-end", label: "sağ alt" }, { value: "bottom-start", label: "sol alt" }, { value: "top-end", label: "sağ üst" }, { value: "top-start", label: "sol üst" }] },
    { key: "title", label: "Başlık (title)", default: "", kind: "text", toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "summary", label: "Özet satırı (summary)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "actions", label: "Toplu düğmeler (actions)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "pause", label: "duraklat / sürdür" }, { value: "none", label: "yok" }],
      toCode: { all: null, pause: '{["pauseAll", "resumeAll"]}', none: "{false}" }, toProp: (v) => (v === "all" ? true : v === "none" ? false : ["pauseAll", "resumeAll"]) },
    { key: "thumbs", label: "Küçük görseller (thumbs)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "rowMotion", label: "Satır hareketi (rowMotion)", default: "slide", options: [{ value: "slide", label: "kayarak" }, { value: "pop", label: "büyüyerek" }, { value: "fade", label: "belirerek" }, { value: "none", label: "yok" }],
      toCode: { slide: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
    // the upload manager's settings in the demo (configureUploads), not props of the component
    { key: "concurrency", label: "Aynı anda yükleme (configureUploads concurrency)", default: 2, min: 1, max: 4, step: 1, prop: false },
    { key: "slow", label: "Yavaş ağ (demo)", default: false, prop: false },
  ],
});

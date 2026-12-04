import { definePlayground } from "../../spec.ts";

interface Values { state: string; direction: string; variant: string; badge: boolean; meta: boolean; thumb: string; actions: string; doneMotion: string }

const MB = 1024 * 1024;
// MarchIDE's bare component needs a task: a sample file in the chosen state
const sample = (state: string) => ({
  name: "tatil-albumu.png", kind: "image", state, total: 8.4 * MB, loaded: state === "done" ? 8.4 * MB : 3.5 * MB,
  speed: 1.9 * MB, eta: 2.6, error: "Bağlantı koptu", pause() {}, resume() {}, cancel() {}, retry() {},
});

export default definePlayground<Values>({
  options: [
    { key: "state", label: "Durum (task.state; vitrinde ilk satır)", default: "uploading",
      options: [{ value: "queued", label: "sırada" }, { value: "uploading", label: "yükleniyor" }, { value: "paused", label: "duraklatıldı" }, { value: "done", label: "bitti" }, { value: "error", label: "hata" }, { value: "canceled", label: "iptal" }],
      prop: "task", toCode: (v) => `{{ name: "tatil-albumu.png", state: "${v}", progress: 0.42 }}`, toProps: (v) => ({ task: sample(String(v)) }) },
    { key: "direction", label: "Yön (direction)", default: "up", options: [{ value: "up", label: "yükleme ↑" }, { value: "down", label: "indirme ↓" }] },
    { key: "variant", label: "Görünüm (variant)", default: "row", options: [{ value: "row", label: "satır" }, { value: "compact", label: "sıkı" }] },
    { key: "badge", label: "Durum rozeti (badge)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "meta", label: "Sayılar satırı (meta)", default: true, visibleWhen: (v) => v.variant === "row", toCode: { true: null, false: "{false}" } },
    { key: "thumb", label: "Küçük görsel (thumb)", default: "auto", options: [{ value: "auto", label: "resim / tür ikonu" }, { value: "off", label: "yok" }], toCode: { auto: null, off: "{false}" }, toProp: (v) => (v === "off" ? false : undefined) },
    { key: "actions", label: "Düğmeler (actions)", default: "all", options: [{ value: "all", label: "duruma uyanlar" }, { value: "cancel", label: "yalnız iptal / yeniden" }, { value: "none", label: "yok" }],
      toCode: { all: null, cancel: '{["cancel", "retry"]}', none: "{false}" }, toProp: (v) => (v === "all" ? true : v === "none" ? false : ["cancel", "retry"]) },
    { key: "doneMotion", label: "Bitiş işareti hareketi (doneMotion)", default: "pop", options: [{ value: "pop", label: "zıplayarak" }, { value: "fade", label: "belirerek" }, { value: "none", label: "yok" }],
      toCode: { pop: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { mode: string; duration: number; warning: number; danger: number; step: string; laps: boolean; controls: boolean; keys: string; layout: string; title: string; motion: string }

const ms = (min: unknown): string => `{${min} * 60e3}`;

export default definePlayground<Values>({
  options: [
    { key: "mode", label: "Yön (mode)", default: "down", options: [{ value: "down", label: "geri sayım" }, { value: "up", label: "kronometre" }], toCode: { down: null } },
    { key: "duration", label: "Süre (duration)", default: 20, min: 1, max: 90, step: 1, unit: "dk", toProp: (v) => Number(v) * 60e3, toCode: (v) => (v === 20 ? null : ms(v)) },
    { key: "warning", label: "Uyarı eşiği (warning)", default: 5, options: [{ value: 10, label: "10 dk" }, { value: 5, label: "5 dk" }, { value: 2, label: "2 dk" }, { value: 0, label: "yok" }],
      toProp: (v) => (v ? Number(v) * 60e3 : false), toCode: (v) => (v === 5 ? null : v ? ms(v) : "{false}") },
    { key: "danger", label: "Tehlike eşiği (danger)", default: 1, options: [{ value: 2, label: "2 dk" }, { value: 1, label: "1 dk" }, { value: 0, label: "yok" }],
      toProp: (v) => (v ? Number(v) * 60e3 : false), toCode: (v) => (v === 1 ? null : v ? ms(v) : "{false}") },
    { key: "step", label: "Ekleme düğmesi (step)", default: "1", options: [{ value: "1", label: "+1 dk" }, { value: "5", label: "+5 dk" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "off" ? false : Number(v) * 60e3), toCode: { "1": null, "5": ms(5), off: "{false}" } },
    { key: "laps", label: "Turlar (laps)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "controls", label: "Düğmeler (controls)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "keys", label: "Tuşlar (keys)", default: "self", options: [{ value: "self", label: "odaktayken" }, { value: "global", label: "sayfanın her yerinde" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { self: null, off: "{false}" } },
    { key: "layout", label: "Yerleşim (layout)", default: "card", options: [{ value: "card", label: "kart" }, { value: "full", label: "tam ekran" }], toCode: { card: null } },
    { key: "title", label: "Başlık (title)", default: "Topluluklar şehri nasıl değiştirir? · Elif Kaya", kind: "text" },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "nopulse", label: "nabız yok" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "nopulse" ? { pulse: false } : true), toCode: { on: null, off: "{false}", nopulse: "{{ pulse: false }}" } },
  ],
});

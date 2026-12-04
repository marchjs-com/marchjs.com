import { definePlayground } from "../../spec.ts";

interface Values {
  focus: number; shortBreak: number; longBreak: number; longEvery: number; autoStartBreaks: boolean; autoStartFocus: boolean;
  ring: string; size: number; thickness: number; colors: string; taskField: boolean; showToday: boolean; keys: string; motion: string; speed: string;
}

export default definePlayground<Values>({
  options: [
    { key: "speed", label: "Vitrin hızı (dakika yerine saniye)", default: "fast", options: [{ value: "fast", label: "hızlı" }, { value: "real", label: "gerçek" }], prop: false },
    { key: "focus", label: "Odak süresi (focus)", default: 25, min: 5, max: 60, step: 5, unit: "dk", toCode: (v) => (v === 25 ? null : `{${v}}`) },
    { key: "shortBreak", label: "Kısa mola (shortBreak)", default: 5, min: 1, max: 15, step: 1, unit: "dk", toCode: (v) => (v === 5 ? null : `{${v}}`) },
    { key: "longBreak", label: "Uzun mola (longBreak)", default: 15, min: 5, max: 30, step: 5, unit: "dk", toCode: (v) => (v === 15 ? null : `{${v}}`) },
    { key: "longEvery", label: "Uzun mola sıklığı (longEvery)", default: 4, options: [2, 3, 4, 5], toCode: (v) => (v === 4 ? null : `{${v}}`) },
    { key: "autoStartBreaks", label: "Mola kendiliğinden başlar (autoStartBreaks)", default: false },
    { key: "autoStartFocus", label: "Odak kendiliğinden başlar (autoStartFocus)", default: false },
    { key: "ring", label: "Halka (ring)", default: "remaining", options: [{ value: "remaining", label: "kalan" }, { value: "elapsed", label: "geçen" }], toCode: { remaining: null } },
    { key: "size", label: "Çap (size)", default: 260, min: 180, max: 340, step: 20, unit: "px", toCode: (v) => (v === 260 ? null : `{${v}}`) },
    { key: "thickness", label: "Kalınlık (thickness)", default: 14, min: 6, max: 24, step: 2, unit: "px", toCode: (v) => (v === 14 ? null : `{${v}}`) },
    { key: "colors", label: "Evre renkleri (colors)", default: "hadi", options: [{ value: "hadi", label: "turuncu · yeşil · mavi" }, { value: "calm", label: "mor · yeşil · altın" }, { value: "pink", label: "pembe · mavi · mor" }],
      toProp: (v) => (v === "calm" ? { focus: "brand-purple", shortBreak: "brand-green", longBreak: "brand-gold" } : v === "pink" ? { focus: "brand-pink", shortBreak: "brand-blue", longBreak: "brand-purple" } : undefined),
      toCode: { hadi: null, calm: '{{ focus: "brand-purple", shortBreak: "brand-green", longBreak: "brand-gold" }}', pink: '{{ focus: "brand-pink", shortBreak: "brand-blue", longBreak: "brand-purple" }}' } },
    { key: "taskField", label: "İş alanı (taskField)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "showToday", label: "Günlük odak toplamı (showToday)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "keys", label: "Tuşlar: Space / S (keys)", default: "inside", options: [{ value: "inside", label: "içerideyken" }, { value: "global", label: "sayfanın her yerinde" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "global" ? "global" : v !== "off"), toCode: { inside: null, global: '"global"', off: "{false}" } },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "hepsi" }, { value: "morph", label: "yalnız renk geçişi" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "morph" ? { breathe: false, digits: false } : undefined),
      toCode: { on: null, morph: "{{ breathe: false, digits: false }}", off: "{false}" } },
  ],
});

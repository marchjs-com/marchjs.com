import { definePlayground } from "../../spec.ts";

interface Values { gesture: string; caption: string; placement: string; repeat: number; hand: string; size: number; ripple: boolean; trail: boolean; motion: boolean; closeButton: boolean; remember: boolean; dismissOnInteract: boolean }

const STROKES = new Set(["swipe-left", "swipe-right", "swipe-up", "swipe-down", "swipe-start", "swipe-end", "drag", "pinch-in", "pinch-out", "scroll"])

export default definePlayground<Values>({
  options: [
    { key: "gesture", label: "Hareket (gesture)", default: "tap", options: [
      { value: "tap", label: "dokun" }, { value: "double-tap", label: "iki kez dokun" }, { value: "long-press", label: "basılı tut" },
      { value: "swipe-left", label: "sola kaydır" }, { value: "swipe-right", label: "sağa kaydır" }, { value: "swipe-up", label: "yukarı kaydır" },
      { value: "swipe-down", label: "aşağı kaydır" }, { value: "swipe-start", label: "başa kaydır" }, { value: "swipe-end", label: "sona kaydır" },
      { value: "drag", label: "sürükle" }, { value: "pinch-in", label: "sıkıştır" }, { value: "pinch-out", label: "iki parmakla aç" }, { value: "scroll", label: "kaydır (liste)" },
    ], toCode: { tap: null } },
    { key: "caption", label: "Açıklama (caption; boşsa hareketin adı)", default: "", kind: "text", toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "placement", label: "Açıklamanın yeri (placement)", default: "bottom", options: [{ value: "bottom", label: "alt" }, { value: "top", label: "üst" }, { value: "bottom-start", label: "alt baş" }, { value: "top-end", label: "üst son" }], toCode: { bottom: null } },
    { key: "repeat", label: "Tekrar (repeat; 0 = sonsuz)", default: 3, min: 0, max: 6, step: 1, visibleWhen: (v) => v.motion, toProp: (v) => (v === 0 ? Infinity : v), toCode: (v) => (v === 3 ? null : v === 0 ? "{Infinity}" : `{${v}}`) },
    { key: "hand", label: "El (hand)", default: "right", options: [{ value: "right", label: "sağ" }, { value: "left", label: "sol" }], visibleWhen: (v) => !String(v.gesture).startsWith("pinch"), toCode: { right: null } },
    { key: "size", label: "El boyu (size)", default: 56, min: 36, max: 96, step: 4, unit: "px", visibleWhen: (v) => !String(v.gesture).startsWith("pinch"), toCode: (v) => (v === 56 ? null : `{${v}}`) },
    { key: "ripple", label: "Basma dalgası (ripple)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "trail", label: "İz (trail)", default: true, visibleWhen: (v) => STROKES.has(String(v.gesture)), toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion; kapalı: durağan çizim)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "closeButton", label: "\"Anladım\" düğmesi (closeButton)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "remember", label: "Bir daha gösterme (remember)", default: false, toProp: (v) => (v ? "showcase" : undefined), toCode: { true: "\"inbox-swipe\"", false: null } },
    { key: "dismissOnInteract", label: "Dokununca kapan (dismissOnInteract)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

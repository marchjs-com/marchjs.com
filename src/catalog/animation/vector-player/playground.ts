import { definePlayground } from "../../spec.ts";

interface Values { controls: boolean; loop: boolean; speed: number; segment: string }

const DOT = { format: "march.vector/v1", width: 100, height: 100, duration: 1200, loop: true, layers: [{ shape: "circle", cx: 50, cy: 50, r: 20, fill: "accent", keys: { scale: [[0, 0.6], [600, 1.2, "out"], [1200, 0.6, "in-out"]] } }] }

export default definePlayground<Values>({
  stage: "center",
  options: [
    // src is required: the IDE's bare component plays a pulsing dot
    { key: "controls", label: "Oynatma çubuğu (controls)", default: true, toCode: { true: "", false: null }, toProps: (v) => ({ controls: v, src: DOT }) },
    { key: "loop", label: "Döngü (loop)", default: true, toCode: { true: "", false: null } },
    { key: "speed", label: "Hız (speed)", default: 1, min: 0.25, max: 3, step: 0.25, unit: "×", toCode: (v) => (v === 1 ? null : `{${v}}`) },
    { key: "segment", label: "İşaret (segment)", default: "", options: [{ value: "", label: "tümü" }, { value: "intro", label: "giriş" }, { value: "sparks", label: "kıvılcımlar" }],
      toProp: (v) => v || null, toCode: (v) => (v ? JSON.stringify(v) : null) },
  ],
  code: { props: { src: "{badge}", label: "\"Ödeme tamam\"" } },
});

import { definePlayground } from "../../spec.ts";
import type { TeleprompterValues } from "./demo.tsx";
import { SCRIPT } from "./demo.tsx";

export default definePlayground<TeleprompterValues>({
  options: [
    { key: "speed", label: "Hız (speed)", default: 1, min: 0.2, max: 4, step: 0.1, unit: "satır/sn", toCode: (v) => (v === 1 ? null : `{${v}}`), toProps: (v) => ({ text: SCRIPT, speed: v }) },
    { key: "size", label: "Yazı boyutu (size)", default: 2.25, min: 1.25, max: 4, step: 0.25, unit: "rem", toCode: (v) => (v === 2.25 ? null : `{${v}}`) },
    { key: "mirror", label: "Ayna (mirror)", default: false },
    { key: "cue", label: "Okuma çizgisi (cue)", default: 33, min: 10, max: 90, step: 1, unit: "%", toProp: (v) => (v as number) / 100, toCode: (v) => (v === 33 ? null : `{${(v as number) / 100}}`) },
    { key: "marker", label: "Okuma okları (marker)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "controls", label: "Denetim çubuğu (controls)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

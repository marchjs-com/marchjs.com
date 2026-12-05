import { definePlayground } from "../../spec.ts";

interface Values { text: string; effect: string; trigger: string; loop: boolean; duration: number; caret: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // text is required: the IDE's bare component gets it too
    { key: "text", label: "Metin (text)", default: "Hızlı kur, küçük gönder", kind: "text" },
    { key: "effect", label: "Efekt (effect)", default: "words", options: [{ value: "typewriter", label: "daktilo" }, { value: "scramble", label: "karışık" }, { value: "words", label: "kelime" }, { value: "letters", label: "harf" }, { value: "lines", label: "satır" }] },
    { key: "trigger", label: "Tetikleyici (trigger)", default: "visible", options: [{ value: "visible", label: "görününce" }, { value: "mount", label: "hemen" }, { value: "hover", label: "üstüne gelince" }, { value: "manual", label: "elle" }], toCode: { visible: null } },
    { key: "loop", label: "Döngü (loop)", default: false, toCode: { false: null, true: "{1800}" }, toProp: (v) => (v ? 1800 : false) },
    { key: "duration", label: "Süre (duration)", default: 900, min: 300, max: 2400, step: 100, unit: " ms", toCode: (v) => (v === 900 ? null : `{${v}}`) },
    { key: "caret", label: "İmleç (caret)", default: true, visibleWhen: (v) => v.effect === "typewriter", toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

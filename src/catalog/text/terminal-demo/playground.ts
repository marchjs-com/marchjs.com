import { definePlayground } from "../../spec.ts";

interface Values { title: string; speed: number; loop: boolean; chrome: boolean; controls: boolean; copy: boolean; prompt: string; motion: boolean }

const SAMPLE = [{ cmd: "npx march create my-app" }, { out: ["[ok] Hazır: 1,4 sn"] }];

export default definePlayground<Values>({
  options: [
    // steps are required: the IDE's bare component gets a two-step session with the title
    { key: "title", label: "Başlık (title)", default: "~/projeler — zsh", kind: "text", toProps: (v) => ({ title: v, steps: SAMPLE }) },
    { key: "speed", label: "Yazma hızı (speed)", default: 42, min: 15, max: 120, step: 5, unit: " ms", toCode: (v) => (v === 42 ? null : `{${v}}`) },
    { key: "loop", label: "Döngü (loop)", default: true },
    { key: "prompt", label: "İstem (prompt)", default: "$", options: [{ value: "$", label: "$" }, { value: "❯", label: "❯" }, { value: "%", label: "%" }], toCode: { $: null } },
    { key: "chrome", label: "Pencere çubuğu (chrome)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "controls", label: "Oynat / duraklat (controls)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "copy", label: "Komutları kopyala (copy)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { steps: "{steps}" } },
});

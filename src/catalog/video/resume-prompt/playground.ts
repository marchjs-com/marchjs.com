import { definePlayground } from "../../spec.ts";
import type { ResumePromptValues } from "./demo.tsx";

// every option writes a prop of ResumePrompt; the raw component in MarchIDE is open with a 12 s length
export default definePlayground<ResumePromptValues>({
  options: [
    { key: "position", label: "Kalınan yer (position, sn)", default: 7, min: 1, max: 11, step: 0.5, unit: "sn", toCode: (v) => `{${v}}`, toProps: (v) => ({ open: true, position: v, duration: 12 }) },
    { key: "title", label: "Başlık (title)", default: true, toCode: { true: '"Kuzey Işığı · S1 B2"', false: null }, toProp: (v) => (v ? "Kuzey Işığı · S1 B2" : undefined) },
    { key: "image", label: "Poster (image)", default: true, toCode: { true: '"/media/dusk.jpg"', false: null }, toProp: (v) => (v ? "/media/dusk.jpg" : undefined) },
    { key: "progress", label: "İzlenen çizgi (progress)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Giriş (motion)", default: "rise", kind: "segmented", options: [{ value: "rise", label: "yüksel" }, { value: "fade", label: "belir" }, { value: "none", label: "yok" }],
      toCode: { rise: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

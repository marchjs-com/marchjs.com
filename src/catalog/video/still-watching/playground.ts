import { definePlayground } from "../../spec.ts";
import type { StillWatchingValues } from "./demo.tsx";

// every option writes a prop of StillWatching; the raw component in MarchIDE is open over its own box
export default definePlayground<StillWatchingValues>({
  options: [
    { key: "title", label: "Başlık (title)", default: true, toCode: { true: '"Kuzey Işığı"', false: null }, toProps: (v) => ({ open: true, title: v ? "Kuzey Işığı" : undefined }) },
    { key: "image", label: "Arka plan karesi (image)", default: true, toCode: { true: '"/media/cover-2.jpg"', false: null }, toProp: (v) => (v ? "/media/cover-2.jpg" : undefined) },
    { key: "question", label: "Kendi sorun (labels.question)", default: "", kind: "text", prop: "labels", toCode: (v) => (v ? `{{ question: () => "${v}" }}` : null), toProp: (v) => (v ? { question: () => v } : undefined) },
    { key: "motion", label: "Giriş (motion)", default: "fade", kind: "segmented", options: [{ value: "fade", label: "belir" }, { value: "zoom", label: "yakınlaş" }, { value: "none", label: "yok" }],
      toCode: { fade: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

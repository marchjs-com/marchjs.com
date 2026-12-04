import { definePlayground } from "../../spec.ts";
import type { SkipButtonValues } from "./demo.tsx";

// every option writes a prop of SkipButton; alone in MarchIDE it reads `time` (a fixed moment inside the intro)
export default definePlayground<SkipButtonValues>({
  options: [
    { key: "placement", label: "Yer (placement)", default: "bottom-end", kind: "segmented", options: [{ value: "bottom-end", label: "alt sonda" }, { value: "bottom-start", label: "alt başta" }, { value: "top-end", label: "üst sonda" }, { value: "inline", label: "akışta" }],
      toCode: { "bottom-end": null }, toProps: (v) => ({ ranges: [{ start: 0, end: 60, kind: "intro" }], time: 20, placement: v }) },
    { key: "look", label: "Görünüm (look)", default: "glass", kind: "segmented", options: [{ value: "glass", label: "cam" }, { value: "solid", label: "dolu" }], toCode: { glass: null } },
    { key: "fill", label: "Kalan süre dolgusu (fill)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "icon", label: "Ok ikonu (icon)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
    { key: "hideCredits", label: "Jenerikte gösterme (hide)", default: false, prop: "hide", toCode: { true: '{["credits"]}', false: null }, toProp: (v) => (v ? ["credits"] : []) },
    { key: "label", label: "Kendi metnin (labels.intro)", default: "", kind: "text", prop: "labels", toCode: (v) => (v ? `{{ intro: "${v}" }}` : null), toProp: (v) => (v ? { intro: v } : undefined) },
    { key: "motion", label: "Giriş (motion)", default: "slide", kind: "segmented", options: [{ value: "slide", label: "kay" }, { value: "fade", label: "belir" }, { value: "pop", label: "zıpla" }, { value: "none", label: "yok" }],
      toCode: { slide: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

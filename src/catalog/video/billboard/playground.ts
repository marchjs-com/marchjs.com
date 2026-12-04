import { definePlayground } from "../../spec.ts";
import { HERO, type BillboardValues } from "./demo.tsx";

const off = (key: keyof BillboardValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of Billboard; the raw component in MarchIDE gets the demo title
export default definePlayground<BillboardValues>({
  options: [
    { ...off("autoplay", "Fragmanı oynat (autoplay)"), toProps: (v: unknown) => ({ title: HERO, height: "26rem", autoplay: v }) },
    off("synopsis", "Özet (synopsis)"),
    off("rating", "Yaş sınırı (rating)"),
    off("mute", "Ses düğmesi (mute)"),
    off("play", "Oynat düğmesi (play)"),
    off("info", "Daha fazla bilgi (info)"),
    { key: "lines", label: "Özet satırı (lines)", default: 3, min: 1, max: 5, step: 1, toCode: (v) => (v === 3 ? null : `{${v}}`) },
    { key: "motion", label: "Hareket (motion)", default: "full", kind: "segmented", options: [{ value: "full", label: "tam" }, { value: "zoom", label: "yakınlaşma" }, { value: "rise", label: "yükselme" }, { value: "none", label: "yok" }],
      toCode: { full: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

import { definePlayground } from "../../spec.ts";
import type { CompareVideoValues } from "./demo.tsx";

const off = (key: keyof CompareVideoValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of CompareVideo; the raw component in MarchIDE gets the site's clip on both sides
export default definePlayground<CompareVideoValues>({
  options: [
    { key: "mode", label: "Kip (mode)", default: "split", kind: "segmented", options: [{ value: "split", label: "bölünmüş" }, { value: "side", label: "yan yana" }, { value: "toggle", label: "A/B" }],
      toCode: { split: null }, toProps: (v) => ({ before: { src: "/media/video.webm", label: "Ham" }, after: { src: "/media/video.webm", label: "Renkli" }, mode: v }) },
    { key: "orientation", label: "Bölücü (orientation)", default: "horizontal", kind: "segmented", options: [{ value: "horizontal", label: "dikey çizgi" }, { value: "vertical", label: "yatay çizgi" }],
      toCode: { horizontal: null }, visibleWhen: (v) => v.mode === "split" },
    off("controls", "Ortak çubuk (controls)"),
    off("modeSwitch", "Kip seçici (modeSwitch)"),
    off("badges", "Önce / sonra etiketleri (badges)"),
    off("sync", "Eşzamanlı (sync)"),
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
  ],
});

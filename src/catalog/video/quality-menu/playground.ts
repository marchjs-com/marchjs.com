import { definePlayground } from "../../spec.ts";
import { SOURCES, type QualityMenuValues } from "./demo.tsx";

// every option writes a prop of QualityMenu; the raw component in MarchIDE gets the three demo sources
export default definePlayground<QualityMenuValues>({
  options: [
    { key: "auto", label: "Otomatik (auto)", default: true, toCode: { true: null, false: "{false}" }, toProps: (v) => ({ sources: SOURCES, auto: v }) },
    { key: "network", label: "Ağ (network)", default: "mid", kind: "segmented", options: [{ value: "fast", label: "hızlı" }, { value: "mid", label: "orta" }, { value: "slow", label: "yavaş" }, { value: "save", label: "veri tasarrufu" }],
      toCode: (v) => `{() => (${JSON.stringify(v === "save" ? { saveData: true } : { downlink: v === "fast" ? 20 : v === "slow" ? 1 : 4 })})}`, visibleWhen: (v) => v.auto },
    { key: "tags", label: "HD / 4K etiketleri (tags)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "inverse", label: "Video üstü (inverse)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

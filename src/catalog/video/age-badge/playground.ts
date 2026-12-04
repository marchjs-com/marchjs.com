import { definePlayground } from "../../spec.ts";
import type { AgeBadgeValues } from "./demo.tsx";

// every option writes a prop of AgeBadge; the raw component in MarchIDE gets rating 13+
export default definePlayground<AgeBadgeValues>({
  stage: "center",
  options: [
    { key: "system", label: "Sistem (system)", default: "age", kind: "segmented", options: [{ value: "age", label: "yaş" }, { value: "mpa", label: "MPA" }],
      toCode: { age: null }, toProps: (v) => ({ rating: v === "mpa" ? "PG-13" : "13+", system: v }) },
    { key: "variant", label: "Görünüm (variant)", default: "outline", kind: "segmented", options: [{ value: "outline", label: "çizgi" }, { value: "solid", label: "dolu" }, { value: "glass", label: "cam" }], toCode: { outline: null } },
    { key: "size", label: "Boyut (size)", default: "md", kind: "segmented", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }, { value: "lg", label: "büyük" }], toCode: { md: null } },
    { key: "descriptors", label: "İçerik uyarıları (descriptors)", default: true, toCode: { true: '{["şiddet", "korku"]}', false: null }, toProp: (v) => (v ? ["şiddet", "korku"] : undefined) },
    { key: "locked", label: "Ebeveyn kilidi (locked)", default: false, toCode: { true: "", false: null } },
  ],
});

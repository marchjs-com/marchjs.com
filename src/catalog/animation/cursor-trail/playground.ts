import { definePlayground } from "../../spec.ts";

interface Values { kind: string; count: number; follow: number }

export default definePlayground<Values>({
  options: [
    { key: "kind", label: "Tür (kind)", default: "dots", options: [{ value: "dots", label: "noktalar" }, { value: "line", label: "şerit" }, { value: "emoji", label: "emoji" }], toCode: { dots: null } },
    { key: "count", label: "Parça sayısı (count)", default: 12, min: 3, max: 30, step: 1, toCode: (v) => (v === 12 ? null : `{${v}}`) },
    { key: "follow", label: "Takip sıkılığı (follow)", default: 0.35, min: 0.1, max: 0.8, step: 0.05, toCode: (v) => (v === 0.35 ? null : `{${v}}`) },
  ],
  code: { children: "<Hero />" },
});

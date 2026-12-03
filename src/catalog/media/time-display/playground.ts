import { definePlayground } from "../../spec.ts";

interface Values { mode: string; toggle: boolean; size: string; hours: boolean; separator: string; live: boolean }

export default definePlayground<Values>({
  options: [
    { key: "mode", label: "Kip (mode)", default: "total", options: [{ value: "total", label: "geçen / toplam" }, { value: "elapsed", label: "geçen" }, { value: "remaining", label: "kalan" }, { value: "both", label: "ikisi" }], toCode: { total: null },
      visibleWhen: (v) => !v.live },
    { key: "toggle", label: "Dokununca kip değişir (toggle)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => !v.live },
    { key: "size", label: "Boyut (size)", default: "lg", options: [{ value: "sm", label: "sm" }, { value: "md", label: "md" }, { value: "lg", label: "lg" }], toCode: { md: null } },
    { key: "hours", label: "Saati hep göster (hours)", default: false, visibleWhen: (v) => !v.live },
    { key: "separator", label: "Ayraç (separator)", default: " / ", kind: "text", visibleWhen: (v) => !v.live && v.mode === "total", toCode: (x) => (x === " / " ? null : JSON.stringify(x)) },
    { key: "live", label: "Canlı yayın (live)", default: false },
  ],
});

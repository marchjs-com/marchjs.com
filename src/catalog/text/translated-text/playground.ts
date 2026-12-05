import { definePlayground } from "../../spec.ts";

interface Values { original: string; bar: string; source: string; delay: number; fail: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // original is required: the IDE's bare component gets it too (the second review of the demo)
    { key: "original", label: "Özgün metin (original)", default: "Die Tasche ist leicht und hält den ganzen Tag. Der Reißverschluss könnte besser sein.", kind: "text" },
    { key: "bar", label: "Satır (bar)", default: "below", options: [{ value: "below", label: "altta" }, { value: "above", label: "üstte" }, { value: "none", label: "yok" }], toCode: { below: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
    { key: "source", label: "Kaynak (source)", default: "Makine çevirisi", kind: "text", toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "delay", label: "Kanca gecikmesi", default: 900, min: 100, max: 3000, step: 100, unit: " ms", prop: false },
    { key: "fail", label: "Kanca hata versin", default: false, prop: false },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

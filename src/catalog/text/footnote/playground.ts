import { definePlayground } from "../../spec.ts";

interface Values { note: string; mode: string; marker: string; motion: boolean }

export default definePlayground<Values>({
  options: [
    // note is required: the IDE's bare component gets it too (the first note of the demo)
    { key: "note", label: "Not (note)", default: "Birinci sürgün; en körpe yapraklar bu dönemde toplanır.", kind: "text" },
    { key: "mode", label: "Gösterim (mode)", default: "side", options: [{ value: "side", label: "yan not" }, { value: "tip", label: "yüzen panel" }, { value: "inline", label: "satır içi" }], toCode: { side: null } },
    { key: "marker", label: "İşaret (marker)", default: "number", options: [{ value: "number", label: "1, 2, 3" }, { value: "star", label: "*, **" }], toCode: { number: null, star: "\"*\"" }, toProp: (v) => (v === "star" ? "*" : undefined) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

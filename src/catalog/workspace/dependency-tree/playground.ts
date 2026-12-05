import { definePlayground } from "../../spec.ts";
import { SHOP } from "./data.ts";

interface Values { depth: number; dedupe: boolean; toolbar: boolean; summary: boolean }

export default definePlayground<Values>({
  options: [
    // data is required: the IDE's bare component gets the sample shop with the depth
    { key: "depth", label: "Başta açık düzey (depth)", default: 1, min: 0, max: 4, step: 1, toCode: (v) => (v === 1 ? null : `{${v}}`), toProps: (v) => ({ depth: v, data: SHOP }) },
    { key: "dedupe", label: "Tekrarları işaretle (dedupe)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "toolbar", label: "Süzgeç ve hepsini aç (toolbar)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "summary", label: "Özet satırı (summary)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { data: "{pkg}" } },
});

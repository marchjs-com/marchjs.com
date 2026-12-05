import { definePlayground } from "../../spec.ts";
import { KAYA } from "./data.ts";

interface Values { size: string; counts: boolean; controls: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // data is required: the IDE's bare component gets the sample family with the card size
    { key: "size", label: "Kart boyutu (cardSize)", default: "roomy", options: [{ value: "roomy", label: "geniş" }, { value: "compact", label: "sık" }],
      prop: "cardSize", toCode: { roomy: null, compact: "{[140, 52]}" }, toProps: (v) => ({ cardSize: v === "compact" ? [140, 52] : [176, 64], data: KAYA }) },
    { key: "counts", label: "Katlama rozetleri (counts)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "controls", label: "Yakınlaştırma çubuğu (controls)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { data: "{family}", "bind:selected": "{$who}" } },
});

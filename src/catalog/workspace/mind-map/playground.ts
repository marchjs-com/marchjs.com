import { definePlayground } from "../../spec.ts";
import { TRIP } from "./data.ts";

interface Values { sides: string; readonly: boolean; controls: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // value is required: the IDE's bare component gets the sample trip with it
    { key: "sides", label: "Dallar (sides)", default: "both", options: [{ value: "both", label: "iki yana" }, { value: "right", label: "sağa" }, { value: "left", label: "sola" }],
      toCode: { both: null }, toProps: (v) => ({ sides: v, value: TRIP }) },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    { key: "controls", label: "Yakınlaştırma çubuğu (controls)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:value": "{$plan}" } },
});

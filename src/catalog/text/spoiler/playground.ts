import { definePlayground } from "../../spec.ts";

interface Values { variant: string; hideAgain: boolean; block: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Örtü (variant)", default: "blur", options: [{ value: "blur", label: "bulanık" }, { value: "bar", label: "şerit" }, { value: "noise", label: "kumlu" }], toCode: { blur: null } },
    { key: "hideAgain", label: "Yeniden gizle (hideAgain)", default: false },
    { key: "block", label: "Blok örneği (block)", default: true, prop: false },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { children: "dedektifin aslında kardeşini aradığı" },
});

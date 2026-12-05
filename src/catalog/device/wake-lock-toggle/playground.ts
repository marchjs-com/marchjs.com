import { definePlayground } from "../../spec.ts";

interface Values { variant: string; hint: boolean }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "switch", options: [{ value: "switch", label: "anahtar" }, { value: "button", label: "ikon düğme" }], toCode: { switch: null } },
    { key: "hint", label: "Açıklama satırı (hint)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
  ],
});

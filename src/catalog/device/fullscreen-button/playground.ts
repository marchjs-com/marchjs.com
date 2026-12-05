import { definePlayground } from "../../spec.ts";

interface Values { target: string; unsupported: string; variant: string }

export default definePlayground<Values>({
  options: [
    { key: "target", label: "Hedef (target)", default: "card", options: [{ value: "card", label: "fotoğraf kartı" }, { value: "page", label: "tüm sayfa" }],
      toProp: () => undefined, toCode: { card: "\"#photo\"", page: null } },
    { key: "unsupported", label: "Desteklenmeyince (unsupported)", default: "disable", options: [{ value: "disable", label: "kapalı" }, { value: "hide", label: "gizli" }], toCode: { disable: null } },
    { key: "variant", label: "Görünüm (variant)", default: "secondary", options: [{ value: "ghost", label: "sade" }, { value: "secondary", label: "ikincil" }, { value: "primary", label: "birincil" }], toCode: { ghost: null } },
  ],
});

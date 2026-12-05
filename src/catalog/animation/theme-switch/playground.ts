import { definePlayground } from "../../spec.ts";

interface Values { variant: string; shape: string; scope: string }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "switch", options: [{ value: "switch", label: "anahtar" }, { value: "icon", label: "ikon düğme" }], toCode: { switch: null } },
    { key: "shape", label: "Geçiş (shape)", default: "circle", options: [{ value: "circle", label: "daire" }, { value: "drip", label: "damla" }, { value: "spray", label: "sprey" }, { value: "sweep", label: "süpürme" }, { value: "splat", label: "sıçrama" }, { value: "none", label: "yok" }], toCode: { circle: null } },
    { key: "scope", label: "Kapsam (value / onChange)", default: "card", prop: false, options: [{ value: "card", label: "bu kart" }, { value: "page", label: "tüm sayfa" }] },
  ],
});

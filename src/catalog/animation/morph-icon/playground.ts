import { definePlayground } from "../../spec.ts";

interface Values { pair: string; size: number; motion: string }

export default definePlayground<Values>({
  stage: "center",
  options: [
    // name is required: the IDE's bare component starts as the menu icon
    { key: "pair", label: "Şekil çifti (name)", default: "menu", prop: "name", options: [{ value: "menu", label: "menü ↔ kapat" }, { value: "play", label: "oynat ↔ duraklat" }, { value: "plus", label: "artı ↔ onay" }, { value: "arrow", label: "oklar" }, { value: "chevron", label: "köşeli oklar" }, { value: "stop", label: "kayıt ↔ dur" }],
      toCode: (v) => (v === "menu" ? "{$open ? \"close\" : \"menu\"}" : v === "play" ? "{$playing ? \"pause\" : \"play\"}" : "{$on ? \"check\" : \"plus\"}"),
      toProp: (v) => (v === "play" ? "play" : v === "plus" ? "plus" : v === "arrow" ? "arrowLeft" : v === "chevron" ? "chevronDown" : "menu") },
    { key: "size", label: "Boyut (size)", default: 28, min: 16, max: 48, step: 2, unit: "px", toCode: (v) => `{${v}}` },
    { key: "motion", label: "Hareket (motion)", default: "spring", options: [{ value: "spring", label: "yay" }, { value: "slow", label: "yavaş" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "slow" ? { duration: 1200, easing: "in-out" } : true), toCode: { spring: null, off: "{false}", slow: "{{ duration: 1200, easing: \"in-out\" }}" } },
  ],
});

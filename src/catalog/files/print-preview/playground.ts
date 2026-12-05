import { definePlayground } from "../../spec.ts";

interface Values { paper: string; orientation: string; margins: string; header: boolean; controls: boolean }

export default definePlayground<Values>({
  options: [
    { key: "paper", label: "Kâğıt (paper)", default: "a4", options: [{ value: "a4", label: "A4" }, { value: "a5", label: "A5" }, { value: "letter", label: "Letter" }, { value: "legal", label: "Legal" }], toCode: { a4: null } },
    { key: "orientation", label: "Yön (orientation)", default: "portrait", options: [{ value: "portrait", label: "dikey" }, { value: "landscape", label: "yatay" }], toCode: { portrait: null } },
    { key: "margins", label: "Kenar boşluğu (margins)", default: "normal", options: [{ value: "none", label: "yok" }, { value: "narrow", label: "dar" }, { value: "normal", label: "normal" }, { value: "wide", label: "geniş" }], toCode: { normal: null } },
    { key: "header", label: "Üst bilgi (header)", default: true, toCode: { true: "{(p, n) => \"HADİ Bilişim\"}", false: null }, toProp: () => undefined },
    { key: "controls", label: "Denetim çubuğu (controls)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { children: "<Invoice />" },
});

import { definePlayground } from "../../spec.ts";
import { TITLES } from "../data.ts";
import type { TitleSearchValues } from "./demo.tsx";

// every option writes a prop of TitleSearch; the raw component in MarchIDE gets the demo catalogue
export default definePlayground<TitleSearchValues>({
  options: [
    { key: "variant", label: "Kart biçimi (variant)", default: "default", kind: "segmented", options: [{ value: "default", label: "yatay" }, { value: "poster", label: "afiş" }],
      toCode: { default: null }, toProps: (v) => ({ titles: TITLES, variant: v }) },
    { key: "genres", label: "Tür çipleri (genres)", default: true, toCode: { true: '{["Gizem", "Dram", "Belgesel", "Bilim kurgu", "Aile"]}', false: null },
      toProp: (v) => (v ? ["Gizem", "Dram", "Belgesel", "Bilim kurgu", "Aile"] : undefined) },
    { key: "suggestions", label: "En çok arananlar (suggestions)", default: true, toCode: { true: '{["Kuzey Işığı", "Dalga Boyu", "Mor Halkalar"]}', false: null },
      toProp: (v) => (v ? ["Kuzey Işığı", "Dalga Boyu", "Mor Halkalar"] : undefined) },
    { key: "count", label: "Sonuç sayısı (count)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "expand", label: "Kartlar büyüsün (expand)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: "pop", kind: "segmented", options: [{ value: "pop", label: "zıpla" }, { value: "fade", label: "belir" }, { value: "rise", label: "yüksel" }, { value: "none", label: "yok" }],
      toCode: { pop: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

import { definePlayground } from "../../spec.ts";
import { MANY, type TitleRowValues } from "./demo.tsx";

const off = (key: keyof TitleRowValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of TitleRow; the raw component in MarchIDE gets the demo titles
export default definePlayground<TitleRowValues>({
  options: [
    { key: "variant", label: "Kart biçimi (variant)", default: "default", kind: "segmented", options: [{ value: "default", label: "yatay" }, { value: "poster", label: "afiş" }, { value: "continue", label: "devam" }, { value: "top10", label: "ilk 10" }],
      toCode: { default: null }, toProps: (v) => ({ heading: "Senin için seçtiklerimiz", titles: MANY, variant: v }) },
    { key: "perView", label: "Görünen kart (perView)", default: "auto", kind: "segmented", options: [{ value: "auto", label: "genişliğe göre" }, { value: "3", label: "3" }, { value: "4", label: "4" }, { value: "6", label: "6" }],
      toCode: { auto: null, "3": "{3}", "4": "{4}", "6": "{6}" }, toProp: (v) => (v === "auto" ? "auto" : Number(v)) },
    off("peek", "Sonrakinin ucu (peek)"),
    off("arrows", "Oklar (arrows)"),
    off("pager", "Sayfa çizgileri (pager)"),
    { key: "seeAll", label: "Tümünü keşfet (seeAll)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "loading", label: "Yükleniyor (loading)", default: false, toCode: { true: "", false: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
  ],
});

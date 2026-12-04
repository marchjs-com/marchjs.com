import { definePlayground } from "../../spec.ts";
import { TITLES } from "../data.ts";
import type { TitleCardValues } from "./demo.tsx";

// every option writes a prop of TitleCard; the raw component in MarchIDE gets the first demo title
export default definePlayground<TitleCardValues>({
  options: [
    { key: "variant", label: "Biçim (variant)", default: "default", kind: "segmented", options: [{ value: "default", label: "yatay" }, { value: "poster", label: "afiş" }, { value: "continue", label: "devam" }, { value: "top10", label: "ilk 10" }],
      toCode: { default: null, top10: { variant: '"top10"', rank: "{1}" } }, toProps: (v) => ({ title: TITLES[0], variant: v, rank: v === "top10" ? 1 : undefined }) },
    { key: "expand", label: "Büyüme (expand)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "preview", label: "Sessiz önizleme (preview)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.expand },
    { key: "caption", label: "Alttaki başlık (caption)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "progress", label: "İzlenen çizgi (progress)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "locked", label: "Kilitli (locked)", default: false, toCode: { true: "", false: null } },
    { key: "motion", label: "Hareket (motion)", default: "grow", kind: "segmented", options: [{ value: "grow", label: "büyü" }, { value: "lift", label: "kalk" }, { value: "none", label: "yok" }],
      toCode: { grow: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

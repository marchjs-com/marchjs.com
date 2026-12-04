import { definePlayground } from "../../spec.ts";
import { SEASONS, TITLES } from "../data.ts";
import { DETAIL, type TitleDetailValues } from "./demo.tsx";

const section = (key: "episodes" | "similar" | "cast" | "about", label: string) => ({ key, label, default: true, prop: "sections", toCode: { true: null, false: `{${JSON.stringify(["episodes", "similar", "cast", "about"].filter((s) => s !== key))}}` } });

// every option writes a prop of TitleDetail; the raw component in MarchIDE opens with the demo title
export default definePlayground<TitleDetailValues>({
  options: [
    { ...section("episodes", "Bölümler (sections)"), toProps: () => ({ open: true, title: DETAIL, seasons: SEASONS, similar: TITLES.slice(1) }) },
    section("similar", "Benzerleri (sections)"),
    section("cast", "Oyuncular (sections)"),
    section("about", "Hakkında (sections)"),
    { key: "trailer", label: "Fragmanlı başlık (trailer)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "side", label: "Yan sütun (side)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Açılış (motion)", default: "morph", kind: "segmented", options: [{ value: "morph", label: "karttan büyü" }, { value: "scale", label: "ölçek" }, { value: "fade", label: "belir" }, { value: "none", label: "yok" }],
      toCode: { morph: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

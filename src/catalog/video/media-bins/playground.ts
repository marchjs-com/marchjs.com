import { definePlayground } from "../../spec.ts";
import type { MediaBinsValues } from "./demo.tsx";
import { MEDIA, BINS } from "../edit-data.ts";

const off = (key: keyof MediaBinsValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of MediaBins; MarchIDE's bare component gets the documentary's bins and media
export default definePlayground<MediaBinsValues>({
  options: [
    { key: "view", label: "Görünüm (view)", default: "grid", kind: "segmented", options: [{ value: "grid", label: "kartlar" }, { value: "list", label: "liste" }],
      toCode: { grid: null }, toProps: (v) => ({ value: BINS(), media: MEDIA(), view: v }) },
    off("tree", "Klasör ağacı (tree)"),
    { ...off("smart", "Akıllı koleksiyonlar (smart)"), visibleWhen: (v) => v.tree },
    off("breadcrumb", "Klasör yolu (breadcrumb)"),
    { key: "toolbar", label: "Araç çubuğu (toolbar)", default: "all", kind: "segmented",
      options: [{ value: "all", label: "hepsi" }, { value: "search", label: "arama + görünüm" }, { value: "none", label: "yok" }],
      toCode: { all: null, search: `{["search", "view"]}`, none: "{false}" }, toProp: (v) => (v === "all" ? true : v === "none" ? false : ["search", "view"]) },
    off("info", "Bilgi şeridi (info)"),
    off("rating", "Puan yıldızları (rating)"),
    off("labelMenu", "Etiket menüsü (labelMenu)"),
    off("scrub", "Önizleme ipucu (scrub)"),
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    off("motion", "Hareket (motion)"),
  ],
});

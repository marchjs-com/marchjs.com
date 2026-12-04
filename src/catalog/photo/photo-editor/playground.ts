// type-only import: the spec is plain data (its page imports it without the editor's own entry)
import type { PlaygroundSpec } from "../../spec.ts";

export interface PhotoEditorValues {
  workspace: string; uiColor: string; tools: string; sample: boolean;
  menu: boolean; optionsBar: boolean; toolbar: boolean; statusBar: boolean; dock: boolean; workspaceSwitcher: boolean; motion: boolean;
}

/** The tool sets of the "tools" option (ids of the built-in tools; demo.tsx reads them too). */
export const TOOL_SETS: Record<string, string[] | undefined> = {
  all: undefined,
  paint: ["brush", "pencil", "eraser", "paint-bucket", "gradient", "eyedropper", "hand", "zoom"],
  select: ["move", "marquee-rect", "lasso", "magic-wand", "quick-selection", "crop", "hand", "zoom"],
};
const TOOLS_CODE: Record<string, string | null> = {
  all: null,
  paint: `{["brush", "pencil", "eraser", "paint-bucket", "gradient", "eyedropper", "hand", "zoom"]}`,
  select: `{["move", "marquee-rect", "lasso", "magic-wand", "quick-selection", "crop", "hand", "zoom"]}`,
};

const spec: PlaygroundSpec<PhotoEditorValues> = {
  options: [
    { key: "workspace", label: "Çalışma alanı (workspace)", default: "essentials", kind: "segmented",
      options: [{ value: "essentials", label: "temel" }, { value: "photography", label: "fotoğraf" }, { value: "painting", label: "boyama" }, { value: "design", label: "tasarım" }] },
    { key: "uiColor", label: "Arayüz rengi (uiColor)", default: "dark", kind: "segmented",
      options: [{ value: "dark", label: "koyu" }, { value: "darker", label: "daha koyu" }, { value: "medium", label: "orta" }, { value: "light", label: "açık" }] },
    { key: "tools", label: "Araçlar (tools)", default: "all", kind: "segmented",
      options: [{ value: "all", label: "hepsi" }, { value: "paint", label: "boyama" }, { value: "select", label: "seçim" }],
      toProp: (v) => TOOL_SETS[String(v)], toCode: TOOLS_CODE },
    // off: a blank white page instead of the generated sample photo
    { key: "sample", label: "Örnek fotoğraf (sample)", default: true,
      toProps: (v) => (v ? {} : { sample: false, documents: [{ width: 1024, height: 768, background: "white" }] }),
      toCode: { true: null, false: { sample: "{false}", documents: `{[{ width: 1024, height: 768, background: "white" }]}` } } },
    { key: "menu", label: "Menü çubuğu (menu)", default: true },
    { key: "optionsBar", label: "Seçenekler çubuğu (optionsBar)", default: true },
    { key: "toolbar", label: "Araç çubuğu (toolbar)", default: true },
    { key: "statusBar", label: "Durum çubuğu (statusBar)", default: true },
    { key: "dock", label: "Paneller (dock)", default: true },
    { key: "workspaceSwitcher", label: "Alan seçici (workspaceSwitcher)", default: true, visibleWhen: (v) => v.menu },
    { key: "motion", label: "Hareket (motion)", default: true },
  ],
  code: { props: { height: '"34rem"' } },
};
export default spec;

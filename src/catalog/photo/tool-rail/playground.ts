import { definePlayground } from "../../spec.ts";
import { crop, sliders, sun, undo, minimize } from "march/icons";

interface Values { tools: string; orientation: string; labelMode: string; size: string; indicator: boolean; shortcuts: boolean; motion: boolean; label: string }

// the required tools: a default list (the same as the stage's), so the bare component works in MarchIDE
const TOOLS = [
  { id: "crop", label: "Kırp", icon: crop, shortcut: "c" },
  { id: "adjust", label: "Ayarla", icon: sliders, shortcut: "a" },
  { id: "filters", label: "Filtreler", icon: sun, shortcut: "f", badge: "Yeni" },
  { id: "resize", label: "Boyut", icon: minimize, shortcut: "b" },
  { id: "history", label: "Geçmiş", icon: undo, badge: 3, disabled: true },
];

export default definePlayground<Values>({
  options: [
    { key: "tools", label: "Araçlar (tools)", default: "5", options: [{ value: "5", label: "5 araç" }, { value: "3", label: "3 araç" }],
      toProp: (v) => TOOLS.slice(0, Number(v)), toCode: () => "{TOOLS}" },
    { key: "orientation", label: "Yön (orientation)", default: "vertical", options: [{ value: "vertical", label: "dikey" }, { value: "horizontal", label: "yatay" }], toCode: { vertical: null } },
    { key: "labelMode", label: "Adlar (labelMode)", default: "hide", options: [{ value: "hide", label: "ipucunda" }, { value: "show", label: "altında" }, { value: "hover", label: "üzerine gelince" }], toCode: { hide: null } },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }, { value: "lg", label: "büyük" }], toCode: { md: null } },
    { key: "indicator", label: "Kayan hap (indicator)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, visibleWhen: (v) => v.indicator || v.labelMode !== "show", toCode: { true: null, false: "{false}" } },
    { key: "shortcuts", label: "Kısayollar: C, A, F, B (shortcuts)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "label", label: "Erişilebilir ad (label)", default: "Araçlar", kind: "text", toCode: (v) => (v === "Araçlar" ? null : JSON.stringify(v)) },
  ],
  code: { props: { "bind:value": "{$tool}" } },
});

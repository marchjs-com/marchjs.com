import { definePlayground } from "../../spec.ts";

// every option writes a prop of VolumeControl; player, icon, format, labels, wheel and motion are shown in MarchIDE's
// VolumeControlLab (they need a function, a player or an interaction)
interface Values { orientation: string; compact: boolean; max: number; showValue: boolean; advanced: boolean; size: string; color: string; inverse: boolean }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "orientation", label: "Yön (orientation)", default: "horizontal", options: [{ value: "horizontal", label: "yatay" }, { value: "vertical", label: "dikey" }] },
    { key: "compact", label: "Küçük: kaydırıcı açılır pencerede (compact)", default: false },
    { key: "max", label: "En yüksek (max)", default: 1, options: [{ value: 1, label: "%100" }, { value: 1.5, label: "%150" }, { value: 2, label: "%200" }], toCode: (v) => (v === 1 ? null : `{${v}}`) },
    { key: "showValue", label: "Yüzdeyi göster (showValue)", default: false, visibleWhen: (v) => !v.compact && v.orientation === "horizontal" },
    { key: "advanced", label: "Mono ve denge (advanced)", default: false },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }] },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "tema" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-blue", label: "mavi" }, { value: "brand-green", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "inverse", label: "Koyu medya üzerinde (inverse)", default: false },
  ],
});

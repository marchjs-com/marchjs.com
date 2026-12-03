import { definePlayground } from "../../spec.ts";

interface Values { controls: string; preview: boolean; sample: string; palette: string; reset: boolean }

export const CONTROLS: Record<string, readonly ("font" | "size" | "color" | "background" | "opacity" | "edge" | "position")[] | undefined> = {
  all: undefined, quick: ["size", "color", "edge"], box: ["background", "opacity", "position"],
};
export const PALETTES: Record<string, readonly string[] | undefined> = { standard: undefined, contrast: ["#ffffff", "#ffff00", "#00ffff", "#000000"] };

export default definePlayground<Values>({
  options: [
    { key: "controls", label: "Denetimler (controls)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "quick", label: "hızlı: boyut, renk, kenar" }, { value: "box", label: "kutu ve konum" }],
      toProp: (v) => CONTROLS[v as string], toCode: { all: null, quick: "{[\"size\", \"color\", \"edge\"]}", box: "{[\"background\", \"opacity\", \"position\"]}" } },
    { key: "preview", label: "Önizleme (preview)", prop: false, default: true },
    { key: "sample", label: "Önizleme metni", prop: "preview", default: "Gün doğuyor; saat dokuzu gösteriyor.", kind: "text", visibleWhen: (v) => v.preview,
      toProp: (v, all) => (all.preview ? v || true : false), toCode: (v, all) => (!all.preview ? "{false}" : v ? JSON.stringify(v) : null) },
    { key: "palette", label: "Metin renkleri (colors)", prop: "colors", default: "standard", options: [{ value: "standard", label: "standart" }, { value: "contrast", label: "yüksek karşıtlık" }],
      visibleWhen: (v) => v.controls !== "box", toProp: (v) => PALETTES[v as string], toCode: { standard: null, contrast: "{[\"#ffffff\", \"#ffff00\", \"#00ffff\", \"#000000\"]}" } },
    { key: "reset", label: "Sıfırla düğmesi (reset)", default: true, toCode: (v) => (v ? null : "{false}") },
  ],
});

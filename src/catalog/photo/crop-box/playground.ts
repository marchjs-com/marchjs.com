import { definePlayground } from "../../spec.ts";

export interface CropBoxValues { aspect: string; aspects: boolean; shape: string; grid: string; controls: string; minSize: number; motion: boolean; labels: boolean; readonly: boolean }

// the card's own texts (demo.tsx)
export const OWN_LABELS = { straighten: "Ufku düzle", reset: "Baştan", free: "Dilediğin gibi", frame: "Çerçeve" };
export const CONTROLS: Record<string, boolean | ("aspects" | "straighten" | "reset")[]> = { all: true, aspects: ["aspects"], tools: ["straighten", "reset"], none: false };

export default definePlayground<CropBoxValues>({
  options: [
    { key: "aspect", label: "Oran (aspect)", default: "free", kind: "segmented", options: [{ value: "free", label: "serbest" }, { value: "1", label: "1:1" }, { value: "1.7778", label: "16:9" }, { value: "0.8", label: "4:5" }],
      visibleWhen: (v) => v.shape !== "circle", toProp: (v) => (v === "free" ? undefined : Number(v)), toCode: { free: null, "1": "{1}", "1.7778": "{16 / 9}", "0.8": "{4 / 5}" } },
    { key: "shape", label: "Biçim (shape)", default: "rect", kind: "segmented", options: [{ value: "rect", label: "dikdörtgen" }, { value: "circle", label: "daire" }], toCode: { rect: null } },
    { key: "grid", label: "Kılavuz (grid)", default: "thirds", kind: "segmented",
      options: [{ value: "thirds", label: "üçte bir" }, { value: "golden", label: "altın oran" }, { value: "diagonal", label: "çapraz" }, { value: "none", label: "yok" }], toCode: { thirds: null } },
    { key: "controls", label: "Denetimler (controls)", default: "all", kind: "segmented",
      options: [{ value: "all", label: "tümü" }, { value: "aspects", label: "yalnız oranlar" }, { value: "tools", label: "düzelt + sıfırla" }, { value: "none", label: "yok" }],
      toProp: (v) => CONTROLS[String(v)], toCode: { all: null, aspects: `{["aspects"]}`, tools: `{["straighten","reset"]}`, none: "{false}" } },
    { key: "aspects", label: "Hazır oranlar (aspects)", default: true, visibleWhen: (v) => v.shape !== "circle" && v.aspect === "free" && (v.controls === "all" || v.controls === "aspects"), toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
    { key: "minSize", label: "En küçük kenar (minSize)", default: 0.08, min: 0.04, max: 0.4, step: 0.02, toCode: (x) => (x === 0.08 ? null : `{${x}}`) },
    { key: "motion", label: "Yerine oturma yayı (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "labels", label: "Kendi metinlerim (labels)", default: false, toProp: (v) => (v ? OWN_LABELS : undefined), toCode: { true: `{${JSON.stringify(OWN_LABELS)}}`, false: null } },
    { key: "readonly", label: "Salt okunur", default: false },
  ],
  code: (v) => `<CropBox bind:value={$crop}${v.shape === "circle" ? ` shape="circle"` : v.aspect === "free" ? "" : ` aspect={${v.aspect === "1.7778" ? "16 / 9" : v.aspect === "0.8" ? "4 / 5" : "1"}}`}${v.grid === "thirds" ? "" : ` grid="${v.grid}"`}${v.controls === "all" ? "" : ` controls={${JSON.stringify(CONTROLS[v.controls])}}`}${v.aspects ? "" : " aspects={false}"}${v.minSize === 0.08 ? "" : ` minSize={${v.minSize}}`}${v.motion ? "" : " motion={false}"}${v.labels ? ` labels={${JSON.stringify(OWN_LABELS)}}` : ""}${v.readonly ? " readonly" : ""} source={photo}>
  <ImageView src={photo} compare="off" />
</CropBox>`,
});

import { definePlayground } from "../../spec.ts";
import { rasterFrom } from "march/image";
import { samplePhoto, type SampleId } from "march/image/samples";

export interface FilterStripValues { photo: string; layout: string; thumbSize: number; slider: boolean; original: boolean; motion: boolean; labels: boolean; readonly: boolean }

// the card's own texts (demo.tsx)
export const OWN_LABELS = { list: "Stiller", original: "Hiçbiri", strength: "Yoğunluk", looks: { noir: "Siyah beyaz", film: "Analog" } };

export default definePlayground<FilterStripValues>({
  options: [
    { key: "photo", label: "Fotoğraf (source)", default: "food", kind: "segmented", prop: "source", toProp: (v) => (v ? rasterFrom(samplePhoto(v as SampleId, 400)) : undefined),
      options: [{ value: "food", label: "yemek" }, { value: "landscape", label: "manzara" }, { value: "portrait", label: "portre" }, { value: "city", label: "şehir" }, { value: "", label: "yok (renk örneği)" }] },
    { key: "layout", label: "Dizilim (layout)", default: "strip", kind: "segmented", options: [{ value: "strip", label: "şerit" }, { value: "grid", label: "ızgara" }], toCode: { strip: null } },
    { key: "thumbSize", label: "Küçük resim (thumbSize)", default: 72, min: 48, max: 120, step: 4, unit: "px", toCode: (x) => (x === 72 ? null : `{${x}}`) },
    { key: "slider", label: "Güç kaydırıcısı (slider)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "original", label: "Orijinal öğesi (original)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "labels", label: "Kendi metinlerim (labels)", default: false, toProp: (v) => (v ? OWN_LABELS : undefined), toCode: { true: `{${JSON.stringify(OWN_LABELS)}}`, false: null } },
    { key: "readonly", label: "Salt okunur", default: false },
  ],
  code: (v) => `<FilterStrip${v.photo ? " source={photo}" : ""} bind:value={$look} bind:strength={$amount} onPreview={(l) => $hover = l}${v.layout === "grid" ? ` layout="grid"` : ""}${v.thumbSize === 72 ? "" : ` thumbSize={${v.thumbSize}}`}${v.slider ? "" : " slider={false}"}${v.original ? "" : " original={false}"}${v.motion ? "" : " motion={false}"}${v.labels ? ` labels={${JSON.stringify(OWN_LABELS)}}` : ""}${v.readonly ? " readonly" : ""} />
<ImageView src={photo} ops={look($hover?.id ?? $look ?? "", $amount / 100)} />`,
});

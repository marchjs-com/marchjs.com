import { definePlayground } from "../../spec.ts";
import { samplePhoto, type SampleId } from "march/image/samples";
import { look } from "march/image/looks";

export interface ImageViewValues { photo: string; look: string; strength: number; compare: string; renderer: string; ratio: string; fit: string; crossfade: number; motion: boolean; zoom: boolean; badges: boolean; alt: string }

const LOOK_NAMES: Record<string, string> = { none: "yok", warm: "sıcak", cinematic: "sinematik", noir: "kara film", vintage: "eskitme", drama: "dram", cool: "serin" };

export default definePlayground<ImageViewValues>({
  options: [
    // src is required: a sample photo drawn in code (march/image/samples), so the bare component has a picture too
    { key: "photo", label: "Fotoğraf (src)", default: "landscape", kind: "segmented", prop: "src", toProp: (v) => samplePhoto(v as SampleId, 1200),
      options: [{ value: "landscape", label: "manzara" }, { value: "portrait", label: "portre" }, { value: "city", label: "şehir" }, { value: "food", label: "yemek" }] },
    { key: "look", label: "Düzenleme (ops)", default: "warm", kind: "chips", prop: "ops", toProp: (v, all) => look(String(v), all.strength / 100),
      options: Object.entries(LOOK_NAMES).map(([value, label]) => ({ value, label })) },
    { key: "strength", label: "Güç", default: 100, min: 0, max: 100, step: 1, unit: "%", prop: false, visibleWhen: (v) => v.look !== "none" },
    { key: "compare", label: "Karşılaştırma (compare)", default: "hold", kind: "segmented",
      options: [{ value: "hold", label: "basılı tut" }, { value: "split", label: "ayırıcı" }, { value: "side", label: "yan yana" }, { value: "off", label: "kapalı" }], toCode: { hold: null } },
    { key: "renderer", label: "Çizici (renderer)", default: "auto", kind: "segmented",
      options: [{ value: "auto", label: "otomatik (GPU)" }, { value: "canvas", label: "Canvas 2D" }, { value: "css", label: "CSS filtresi" }], toCode: { auto: null } },
    { key: "ratio", label: "Oran (ratio)", default: "", kind: "segmented",
      options: [{ value: "", label: "görselin" }, { value: "1 / 1", label: "1:1" }, { value: "16 / 9", label: "16:9" }], toProp: (v) => (v || undefined), toCode: { "": null } },
    { key: "fit", label: "Sığdırma (fit)", default: "contain", kind: "segmented", options: [{ value: "contain", label: "içine sığdır" }, { value: "cover", label: "kapla" }],
      visibleWhen: (v) => v.ratio !== "" && v.compare !== "split", toCode: { contain: null } },
    { key: "crossfade", label: "Geçiş (crossfade)", default: 220, min: 0, max: 800, step: 20, unit: "ms", visibleWhen: (v) => v.motion && v.renderer !== "css", toCode: (x) => (x === 220 ? null : `{${x}}`) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "zoom", label: "Yakınlaştır (zoom)", default: false, visibleWhen: (v) => v.compare === "hold" || v.compare === "off", toCode: { true: "", false: null } },
    { key: "badges", label: "Köşe etiketleri (badges)", default: true, visibleWhen: (v) => v.compare !== "off", toCode: { true: null, false: "{false}" } },
    { key: "alt", label: "Açıklama (alt)", default: "Gün batımında tepeler", kind: "text" },
  ],
  code: (v) => `<ImageView src={photo} ops={look("${v.look}", ${v.strength / 100})}${v.compare === "hold" ? "" : ` compare="${v.compare}"`}${v.renderer === "auto" ? "" : ` renderer="${v.renderer}"`}${v.ratio ? ` ratio="${v.ratio}"` : ""}${v.ratio && v.fit === "cover" ? ` fit="cover"` : ""}${v.crossfade === 220 ? "" : ` crossfade={${v.crossfade}}`}${v.motion ? "" : " motion={false}"}${v.zoom && (v.compare === "hold" || v.compare === "off") ? " zoom" : ""}${v.badges ? "" : " badges={false}"} alt="${v.alt}" />`,
});

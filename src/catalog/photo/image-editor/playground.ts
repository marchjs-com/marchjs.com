import { definePlayground } from "../../spec.ts";
import { samplePhoto, type SampleId } from "march/image/samples";
import type { EditorTool } from "march/components/photo/image-editor";

export interface ImageEditorValues { photo: string; tools: string; aspect: string; shape: string; start: string; size: boolean; motion: boolean; output: string }

/** The steps each "tools" choice offers (demo.tsx). */
export const TOOLS: Record<string, EditorTool[]> = { all: ["crop", "filter", "adjust"], cropFilter: ["crop", "filter"], filter: ["filter"] };
/** The start step when the chosen tools have it (otherwise the editor's default: the first step). */
export const startOf = (v: ImageEditorValues): EditorTool | undefined => { const t = TOOLS[v.tools] ?? TOOLS.all!; return t.includes(v.start as EditorTool) && v.start !== t[0] ? v.start as EditorTool : undefined; };
/** The fixed aspect, when the crop step is there and the shape is a rectangle. */
export const aspectOf = (v: ImageEditorValues): number | undefined => (v.aspect === "free" || v.shape === "circle" ? undefined : Number(v.aspect));
const hasCrop = (v: ImageEditorValues): boolean => (TOOLS[v.tools] ?? TOOLS.all!).includes("crop");
const ASPECT_CODE: Record<string, string> = { "1": "{1}", "0.8": "{4 / 5}", "1.7778": "{16 / 9}" };

export default definePlayground<ImageEditorValues>({
  options: [
    { key: "photo", label: "Fotoğraf (src)", default: "portrait", kind: "segmented", prop: "src", toProp: (v) => samplePhoto(v as SampleId, 1000), toCode: () => "{photo}",
      options: [{ value: "portrait", label: "portre" }, { value: "landscape", label: "manzara" }, { value: "city", label: "şehir" }, { value: "food", label: "yemek" }] },
    { key: "tools", label: "Adımlar (tools)", default: "all", kind: "segmented",
      options: [{ value: "all", label: "kırp + filtre + ayar" }, { value: "cropFilter", label: "kırp + filtre" }, { value: "filter", label: "yalnız filtre" }],
      toProp: (v) => (v === "all" ? undefined : TOOLS[String(v)]), toCode: { all: null, cropFilter: `{["crop", "filter"]}`, filter: `{["filter"]}` } },
    { key: "aspect", label: "Oran (aspect)", default: "free", kind: "segmented", visibleWhen: (v) => hasCrop(v) && v.shape !== "circle",
      options: [{ value: "free", label: "serbest" }, { value: "1", label: "1:1" }, { value: "0.8", label: "4:5" }, { value: "1.7778", label: "16:9" }],
      toProp: (v, all) => aspectOf({ ...all, aspect: String(v) }), toCode: (v, all) => (aspectOf({ ...all, aspect: String(v) }) == null ? null : ASPECT_CODE[String(v)] ?? null) },
    { key: "shape", label: "Biçim (shape)", default: "rect", kind: "segmented", visibleWhen: hasCrop,
      options: [{ value: "rect", label: "dikdörtgen" }, { value: "circle", label: "daire (avatar)" }], toCode: { rect: null } },
    { key: "start", label: "İlk adım (start)", default: "crop", kind: "segmented", visibleWhen: (v) => v.tools === "all" || v.tools === "cropFilter",
      options: [{ value: "crop", label: "kırp" }, { value: "filter", label: "filtre" }, { value: "adjust", label: "ayar" }],
      toProp: (v, all) => startOf({ ...all, start: String(v) }), toCode: (v, all) => { const s = startOf({ ...all, start: String(v) }); return s ? `"${s}"` : null; } },
    { key: "size", label: "Tahmini boyut (size)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "output", label: "Çıktı türü (output)", default: "image/jpeg", kind: "segmented",
      options: [{ value: "image/jpeg", label: "JPEG" }, { value: "image/webp", label: "WebP" }, { value: "image/png", label: "PNG" }],
      toProp: (v) => (v === "image/jpeg" ? undefined : { type: v }), toCode: (v) => (v === "image/jpeg" ? null : `{{ type: "${v}" }}`) },
  ],
  code: { props: { onDone: "{(blob) => $result = URL.createObjectURL(blob)}" } },
});

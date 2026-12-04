import { definePlayground } from "../../spec.ts";

interface Values {
  view: string; size: string; select: string; kind: string; folders: boolean; tags: boolean; search: boolean; sort: string; order: string;
  duplicates: boolean; details: boolean; import: boolean; actions: string; labels: boolean; motion: boolean; empty: boolean;
}

const full = (v: Values): boolean => !v.empty;

export default definePlayground<Values>({
  options: [
    { key: "view", label: "Görünüm (view)", default: "grid", options: [{ value: "grid", label: "ızgara" }, { value: "list", label: "liste" }, { value: "masonry", label: "duvar" }], toCode: { grid: null } },
    { key: "size", label: "Karo boyutu (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }, { value: "lg", label: "büyük" }],
      visibleWhen: (v) => full(v) && v.view !== "list", toCode: { md: null } },
    { key: "select", label: "Seçim (select)", default: "multiple", options: [{ value: "none", label: "yok" }, { value: "single", label: "tek" }, { value: "multiple", label: "çoklu" }], visibleWhen: full, toCode: { multiple: null } },
    { key: "kind", label: "Türler (kind)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "image", label: "görsel" }, { value: "video", label: "video" }, { value: "audio", label: "ses" }, { value: "visual", label: "görsel + video" }],
      visibleWhen: full, toCode: { all: null, image: "\"image\"", video: "\"video\"", audio: "\"audio\"", visual: "{[\"image\", \"video\"]}" },
      toProp: (v) => ({ all: undefined, image: "image", video: "video", audio: "audio", visual: ["image", "video"] } as Record<string, unknown>)[v as string] },
    { key: "sort", label: "Sıralama (sort)", default: "date", options: [{ value: "date", label: "tarih" }, { value: "name", label: "ad" }, { value: "size", label: "boyut" }, { value: "duration", label: "süre" }, { value: "kind", label: "tür" }, { value: "off", label: "menü yok" }],
      visibleWhen: full, toCode: (v) => (v === "date" ? null : v === "off" ? "{false}" : JSON.stringify(v)), toProp: (v) => (v === "off" ? false : v) },
    { key: "order", label: "Yön (order)", default: "desc", options: [{ value: "desc", label: "azalan" }, { value: "asc", label: "artan" }], visibleWhen: (v) => full(v) && v.sort !== "off", toCode: { desc: null } },
    { key: "folders", label: "Klasörler (folders)", default: true, visibleWhen: full, toCode: { true: null, false: "{false}" } },
    { key: "tags", label: "Etiket çipleri (tags)", default: true, visibleWhen: full, toCode: { true: null, false: "{false}" } },
    { key: "search", label: "Arama (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "duplicates", label: "Kopya bulucu (duplicates)", default: true, visibleWhen: full, toCode: { true: null, false: "{false}" } },
    { key: "details", label: "Ayrıntılar paneli (details)", default: true, visibleWhen: full, toCode: { true: null, false: "{false}" } },
    { key: "import", label: "İçe aktarma (import)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "actions", label: "Eylemler (actions)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "few", label: "yıldız + indir" }, { value: "none", label: "yok" }],
      visibleWhen: (v) => full(v) && v.select !== "none", toCode: { all: null, few: "{[\"star\", \"download\"]}", none: "{false}" },
      toProp: (v) => ({ all: true, few: ["star", "download"], none: false } as Record<string, unknown>)[v as string] },
    { key: "labels", label: "Kendi metinler (labels)", default: false, toCode: { false: null, true: "{{ library: \"Fotoğraflarım\", search: \"Fotoğraflarımda ara\", import: \"Yükle\" }}" },
      toProp: (v) => (v ? { library: "Fotoğraflarım", search: "Fotoğraflarımda ara", import: "Yükle", empty: "Burası boş" } : undefined) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "empty", prop: "library", label: "Boş kitaplıkla dene (library)", default: false, toCode: { false: null, true: "{createMediaLibrary({ store: \"memory\" })}" }, toProp: () => undefined },
  ],
});

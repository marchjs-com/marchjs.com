import { definePlayground } from "../../spec.ts";

interface Values { source: string; mode: string; safeArea: boolean; templates: string; background: string; motion: boolean; labels: boolean }

// the card's own texts (demo.tsx)
const OWN = { create: "{0} dosyayı hazırla", results: "Paylaşmaya hazır", focusHint: "Güneşi sürükle: her kırpım onu tutar." };

export default definePlayground<Values>({
  options: [
    // source is required: the card draws a poster (or records a 4-second clip of it)
    { key: "source", label: "Kaynak (source)", default: "poster", kind: "segmented", options: [{ value: "poster", label: "afiş (resim)" }, { value: "video", label: "4 sn video" }],
      toCode: { poster: "{posterBlob}", video: "{clipBlob}" } },
    { key: "mode", label: "Yerleşim (mode)", default: "cover", kind: "segmented", options: [{ value: "cover", label: "doldur" }, { value: "contain", label: "sığdır" }, { value: "blur-fill", label: "bulanık dolgu" }],
      toCode: { cover: null } },
    { key: "background", label: "Şerit rengi (background)", default: "#000000", options: [{ value: "#000000", label: "siyah" }, { value: "#ffffff", label: "beyaz" }, { value: "#2a0f5c", label: "mor" }],
      visibleWhen: (v) => v.mode === "contain", toCode: (v) => (v === "#000000" ? null : JSON.stringify(v)) },
    { key: "templates", label: "Boyutlar (templates)", default: "all", kind: "segmented", options: [{ value: "all", label: "hepsi" }, { value: "social", label: "sosyal" }, { value: "covers", label: "kapaklar" }],
      toCode: { all: null, social: `{["story","post-square","post-portrait","post-landscape","pin","short-video"]}`, covers: `{["cover-wide","video-thumbnail","profile-banner","page-cover"]}` } },
    { key: "safeArea", label: "Güvenli alanlar (safeArea)", default: false },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "labels", label: "Kendi metinlerim", default: false, toCode: { true: `{${JSON.stringify(OWN)}}`, false: null } },
  ],
});

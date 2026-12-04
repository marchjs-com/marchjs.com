import { definePlayground } from "../../spec.ts";

interface Values { columns: number; skinTones: boolean; recent: number; categories: boolean; search: boolean; preview: boolean; version: number; motion: boolean; more: boolean }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "more", label: "ReactionPicker'ın + düğmesiyle aç (onMore)", default: false, prop: false },
    { key: "columns", label: "Sütun (columns)", default: 8, min: 5, max: 11, step: 1, toCode: (v) => (v === 8 ? null : `{${v}}`) },
    { key: "skinTones", label: "Ten rengi seçici (skinTones)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "recent", label: "Son kullanılanlar (recent)", default: 24, options: [{ value: 24, label: "24" }, { value: 8, label: "8" }, { value: 0, label: "yok" }], toCode: (v) => (v === 24 ? null : `{${v}}`) },
    { key: "categories", label: "Kategori düğmeleri (categories)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "search", label: "Arama (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "preview", label: "Önizleme (preview)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "version", label: "En yeni emoji sürümü (version)", default: 15.1, options: [{ value: 12, label: "12" }, { value: 15.1, label: "15.1" }, { value: 16, label: "16" }], toCode: (v) => (v === 15.1 ? null : `{${v}}`) },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

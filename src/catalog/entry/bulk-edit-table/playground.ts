import { definePlayground } from "../../spec.ts";
import { schema, type SchemaSpec } from "march/schema";

interface Values { schema: string; rows: string; rowHeight: number; tools: string; fillHandle: boolean; dirtyMarks: boolean; paste: string; grow: boolean; maxRows: number; decimal: string; dateOrder: string; columnMenu: boolean; motion: string; labels: boolean }

// The schema and rows MarchIDE's raw <BulkEditTable /> gets (schema is required: the JSON spec becomes schema(spec)).
// A helper writes the fields (test/playground-keys.test.js would read literal keys as options).
const field = (type: string, label: string, more: Record<string, unknown> = {}) => ({ type, label, ...more });
export const SCHEMA = JSON.stringify({
  name: field("text", "Ürün", { required: true, max: 40 }),
  price: field("money", "Fiyat", { currency: "TRY", min: 0 }),
  stock: field("int", "Stok", { min: 0 }),
  status: field("pick", "Durum", { options: [{ value: "draft", label: "Taslak" }, { value: "live", label: "Yayında" }, { value: "out", label: "Tükendi" }] }),
  launch: field("date", "Çıkış"),
  featured: field("bool", "Vitrinde"),
});
const row = (name: string, price: number, stock: number, status: string, launch: string | null, featured: boolean) => ({ name, price, stock, status, launch, featured });
export const ROWS = JSON.stringify([
  row("Kurşun kalem", 12.5, 240, "live", "2026-01-05", true),
  row("Spiralli defter", 48, 85, "live", "2026-02-10", false),
  row("Suluboya seti", 165, 12, "draft", null, false),
  row("Cetvel 30 cm", 22, 0, "out", "2025-09-01", false),
]);
// the option's JSON text (or the value already parsed) → a schema; a broken spec falls back to the default one
export const toSchema = (json: unknown) => {
  try { return schema((json && typeof json === "object" ? json : JSON.parse(String(json || SCHEMA))) as SchemaSpec) } catch { return schema(JSON.parse(SCHEMA) as SchemaSpec) }
};

export default definePlayground<Values>({
  options: [
    { key: "schema", label: "Şema (schema, JSON alanlar)", default: SCHEMA, kind: "json", toProp: (x) => toSchema(x), toCode: (x) => `{schema(${String(x)})}` },
    { key: "rows", label: "Satırlar (rows, JSON)", default: ROWS, kind: "json", toCode: (x) => `{${String(x)}}` },
    { key: "rowHeight", label: "Yoğunluk (rowHeight)", default: 36, options: [{ value: 30, label: "sıkı" }, { value: 36, label: "normal" }, { value: 44, label: "rahat" }], toCode: (v) => (v === 36 ? null : `{${v}}`) },
    { key: "tools", label: "Araç çubuğu (tools)", default: "full", options: [{ value: "full", label: "tam" }, { value: "lean", label: "sade" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "off" ? false : v === "lean" ? { fill: false, duplicate: false, undo: false } : true), toCode: { full: null, lean: "{{ fill: false, duplicate: false, undo: false }}", off: "{false}" } },
    { key: "fillHandle", label: "Doldurma tutamacı (fillHandle)", default: true },
    { key: "dirtyMarks", label: "Değişiklik işaretleri (dirtyMarks)", default: true },
    { key: "paste", label: "Yapıştırma (paste)", default: "auto", options: [{ value: "auto", label: "otomatik" }, { value: "tsv", label: "TSV" }, { value: "csv", label: "CSV" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "auto" ? true : v), toCode: { auto: null, tsv: '"tsv"', csv: '"csv"', off: "{false}" } },
    { key: "grow", label: "Uzun yapıştırma satır ekler (grow)", default: true, visibleWhen: (v) => v.paste !== "off" },
    { key: "maxRows", label: "En çok satır (maxRows)", default: 0, options: [{ value: 0, label: "sınırsız" }, { value: 4, label: "4 (yapıştırma büyütemez)" }, { value: 8, label: "8" }], toProp: (v) => (v ? v : undefined), toCode: (v) => (v ? `{${v}}` : null) },
    { key: "decimal", label: "Ondalık işareti (decimal; \"1.250\" nasıl okunur)", default: ",", options: [{ value: ",", label: "virgül (1.250 = bin iki yüz elli)" }, { value: ".", label: "nokta (1.250 = bir virgül yirmi beş)" }], visibleWhen: (v) => v.paste !== "off" },
    { key: "dateOrder", label: "Tarih sırası (dateOrder; 03/04/2026)", default: "dmy", options: [{ value: "dmy", label: "gün/ay" }, { value: "mdy", label: "ay/gün" }], visibleWhen: (v) => v.paste !== "off" },
    { key: "columnMenu", label: "Sütun menüsü (⋮)", default: true },
    { key: "motion", label: "Hareket (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "calm", label: "sakin (silme ve hata yok)" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "calm" ? { removed: false, error: false } : true), toCode: { on: null, calm: "{{ removed: false, error: false }}", off: "{false}" } },
    // the showcase card's own: shop texts instead of the built-in ones
    { key: "labels", label: "Kendi metinlerim (mağaza)", default: false, prop: false },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { format: string; formats: string; scopes: string; preview: number; delimiter: string; download: boolean; size: string; motion: string; labels: boolean }

// Orders of a small shop: the card's rows (and MarchIDE's raw <ExportDialog />: open, onClose and rows are required).
const order = (no: number, customer: string, city: string, total: number, paid: boolean, date: string) => ({ no, customer, city, total, paid, date });
export const ORDERS = [
  order(1041, "Ayşe Yılmaz", "İstanbul", 1250.5, true, "2026-11-02"),
  order(1042, "Mert Kaya", "Ankara", 89.9, false, "2026-11-03"),
  order(1043, "Elif Demir", "İzmir", 432, true, "2026-11-03"),
  order(1044, "Can Öztürk", "Bursa", 2210, true, "2026-11-05"),
  order(1045, "Deniz Ak", "Antalya", 64.75, false, "2026-11-06"),
  order(1046, "Selin Er", "İstanbul", 980, true, "2026-11-08"),
];

export default definePlayground<Values>({
  options: [
    { key: "format", label: "Başlangıç biçimi (defaults.format)", default: "csv", options: [{ value: "csv", label: "CSV" }, { value: "xlsx", label: "Excel" }, { value: "tsv", label: "TSV" }, { value: "json", label: "JSON" }], prop: false,
      toProps: () => ({ open: true, onClose: () => {}, rows: ORDERS }) },
    { key: "formats", label: "Sunulan biçimler (formats)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "sheet", label: "CSV + Excel" }, { value: "data", label: "JSON + TSV" }],
      toProp: (v) => (v === "sheet" ? ["csv", "xlsx"] : v === "data" ? ["json", "tsv"] : undefined), toCode: { all: null, sheet: '{["csv", "xlsx"]}', data: '{["json", "tsv"]}' } },
    { key: "scopes", label: "Satır seçenekleri (filtered, selected)", default: "both", options: [{ value: "both", label: "süzülen + seçilen" }, { value: "filtered", label: "yalnız süzülen" }, { value: "all", label: "yalnız tümü" }], prop: false },
    { key: "preview", label: "Önizleme satırı (preview)", default: 5, options: [{ value: 0, label: "yok" }, { value: 3, label: "3" }, { value: 5, label: "5" }], toProp: (v) => (v ? v : false), toCode: (v) => (v === 5 ? null : v ? `{${v}}` : "{false}") },
    { key: "delimiter", label: "CSV ayracı (defaults.delimiter)", default: ",", options: [{ value: ",", label: "virgül" }, { value: ";", label: "noktalı virgül (Excel TR)" }], prop: false },
    { key: "download", label: "Dosyayı indir (download)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "size", label: "Pencere boyutu (size)", default: "lg", options: [{ value: "md", label: "orta" }, { value: "lg", label: "geniş" }, { value: "full", label: "tam" }], toCode: { md: null } },
    { key: "motion", label: "Pencere girişi (motion)", default: "scale", options: [{ value: "scale", label: "büyüme" }, { value: "rise", label: "yükselme" }, { value: "fade", label: "solma" }, { value: "none", label: "yok" }], toCode: { scale: null } },
    { key: "labels", label: "Kendi metinlerim", default: false, prop: false },
  ],
  code: { props: { open: "{$open}", onClose: "{() => $open = false}", rows: "{orders}", filtered: "{paid}", selected: "{$picked}", defaults: "{{ filename: \"siparisler\" }}" } },
});

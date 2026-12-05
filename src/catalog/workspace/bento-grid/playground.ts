import { definePlayground } from "../../spec.ts";

interface Values { columns: string; rowHeight: number; gap: number; dense: boolean; editable: boolean; reveal: string; hover: string; stagger: number; motion: boolean; labels: boolean }

// MarchIDE's raw <BentoGrid /> gets these tiles (tiles is required).
const tile = (id: string, span: string, title: string, body: string, color?: string) => ({ id, span, title, body, color });
export const TILES = [
  tile("sales", "2x2", "Bugünkü satış", "₺18.420 · dünden %12 fazla", "brand-orange"),
  tile("orders", "1x1", "Sipariş", "146"),
  tile("rating", "1x1", "Puan", "4,8 / 5", "brand-gold"),
  tile("new", "2x1", "Yeni: kış menüsü", "Salep, sıcak çikolata ve tarçınlı kurabiye", "brand-purple"),
  tile("stock", "1x2", "Stok uyarısı", "Yulaf sütü azalıyor: 6 kutu kaldı", "danger"),
  tile("team", "1x1", "Vardiya", "Ece, Mert, Can"),
];

export default definePlayground<Values>({
  options: [
    { key: "columns", label: "Sütunlar (columns)", default: "auto", options: [{ value: "auto", label: "otomatik" }, { value: "2", label: "2" }, { value: "3", label: "3" }, { value: "4", label: "4" }],
      toProp: (v) => (v === "auto" ? "auto" : Number(v)), toProps: () => ({ tiles: TILES }), toCode: (v) => (v === "auto" ? null : `{${v}}`) },
    { key: "rowHeight", label: "Satır yüksekliği (rowHeight)", default: 130, min: 90, max: 200, step: 10, unit: "px", toCode: (v) => (v === 150 ? null : `{${v}}`) },
    { key: "gap", label: "Boşluk (gap)", default: 12, min: 4, max: 24, step: 2, unit: "px", toCode: (v) => (v === 12 ? null : `{${v}}`) },
    { key: "dense", label: "Boşlukları doldur (dense)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "editable", label: "Düzenleme kipi (editable)", default: false },
    { key: "reveal", label: "Giriş (reveal)", default: "rise", options: [{ value: "rise", label: "yükselme" }, { value: "fade", label: "solma" }, { value: "pop", label: "patlama" }, { value: "none", label: "yok" }], toCode: { rise: null } },
    { key: "stagger", label: "Sıra arası (stagger)", default: 60, min: 0, max: 200, step: 20, unit: "ms", visibleWhen: (v) => v.reveal !== "none", toCode: (v) => (v === 60 ? null : `{${v}}`) },
    { key: "hover", label: "Üzerine gelince (hover)", default: "lift", options: [{ value: "lift", label: "kalkma" }, { value: "tilt", label: "eğilme" }, { value: "none", label: "yok" }], toCode: { lift: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "labels", label: "Kendi metinlerim", default: false, prop: false },
  ],
  code: { props: { tiles: "{$tiles}", onChange: "{(t) => $tiles = t}" } },
});

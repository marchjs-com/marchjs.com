import { definePlayground } from "../../spec.ts";
import { seatRows, seatTable, type SeatPlan } from "march/components/location/seat-picker";
import type { ColorToken } from "march/theme";

// the two plans of the card (the demo draws them; the IDE's raw <SeatPicker /> gets the hall)
export const PALETTES: Record<string, ColorToken[]> = { brand: ["brand-orange", "brand-blue", "brand-green", "brand-purple"], cat: ["cat-5", "cat-2", "cat-3", "cat-7"] };

export function hallPlan(colors: ColorToken[]): SeatPlan {
  return {
    categories: [
      { id: "vip", name: "Sahne önü", price: 1250, color: colors[0] },
      { id: "std", name: "Parter", price: 750, color: colors[1] },
      { id: "eco", name: "Balkon", price: 450, color: colors[2] },
    ],
    shapes: [
      { kind: "stage", x: 450, y: 52, w: 440, h: 74, label: "Sahne", shape: "arc" },
      { kind: "exit", x: 40, y: 800, w: 54, h: 22, label: "Çıkış" },
      { kind: "exit", x: 860, y: 800, w: 54, h: 22, label: "Çıkış" },
      { kind: "label", x: 450, y: 612, label: "· · · ses ve ışık masası · · ·" },
    ],
    sections: [
      { id: "front", name: "Sahne önü", category: "vip", rows: seatRows({ labels: "ABCD", count: (i) => 16 + i * 2, x: 450, y: 165, curve: 560, rowGap: 32, gaps: [8], accessible: { A: [1, 16] }, companion: { A: [2, 15] } }) },
      { id: "hall", name: "Parter", category: "std", rows: seatRows({ labels: "EFGHIJK", count: 24, x: 450, y: 380, curve: 760, rowGap: 30, gaps: [6, 18], accessible: { K: [1, 24] }, companion: { K: [2, 23] } }) },
      { id: "balcony", name: "Balkon", category: "eco", rows: seatRows({ labels: "LMNO", count: (i) => 28 + i, x: 450, y: 670, curve: 1400, rowGap: 30 }) },
    ],
  };
}

export function tablesPlan(colors: ColorToken[]): SeatPlan {
  return {
    categories: [
      { id: "window", name: "Pencere kenarı", price: 450, color: colors[3] },
      { id: "hall", name: "Salon", price: 300, color: colors[1] },
      { id: "lodge", name: "Loca (masa)", price: 400, color: colors[0] },
    ],
    shapes: [
      { kind: "label", x: 60, y: 40, label: "Kordon manzarası" },
      { kind: "bar", x: 640, y: 380, w: 200, h: 46, label: "Bar" },
      { kind: "area", x: 640, y: 80, w: 200, h: 90, label: "Sahne · canlı müzik" },
      { kind: "exit", x: 330, y: 470, w: 60, h: 22, label: "Giriş" },
    ],
    sections: [
      { id: "window", name: "Pencere kenarı", category: "window", tables: [0, 1, 2, 3].map((i) => seatTable({ id: `p${i + 1}`, label: `P${i + 1}`, x: 70 + i * 120, y: 110, chairs: 4, status: i === 1 ? { 2: "taken", 3: "taken" } : undefined })) },
      { id: "hall", name: "Salon", category: "hall", tables: [0, 1, 2].map((i) => seatTable({ id: `s${i + 1}`, label: `S${i + 1}`, x: 90 + i * 150, y: 270, chairs: 6, shape: "rect", w: 46 })) },
      { id: "lodge", name: "Loca", category: "lodge", tables: [seatTable({ id: "l1", label: "Loca", x: 640, y: 250, chairs: 8, r: 34, whole: true })] },
    ],
  };
}


interface Values { plan: string; max: number; legend: string; summary: boolean; motion: string; controls: string; minimap: boolean; palette: string; color: string; gapRule: string; minTogether: number; label: string }

export default definePlayground<Values>({
  options: [
    // plan is required: a raw <SeatPicker /> gets the hall (or the tables), built with seatRows / seatTable
    { key: "plan", label: "Plan (plan)", default: "hall", options: [{ value: "hall", label: "konser salonu" }, { value: "tables", label: "restoran masaları" }],
      toProp: (v) => (v === "tables" ? tablesPlan(PALETTES.brand!) : hallPlan(PALETTES.brand!)), toCode: { hall: "{hall}", tables: "{tables}" } },
    { key: "max", label: "En çok koltuk (max)", default: 6, options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 4, label: "4" }, { value: 6, label: "6" }, { value: 0, label: "sınırsız" }],
      toProp: (v) => (v ? v : undefined), toCode: (v) => (v ? `{${v}}` : null) },
    { key: "minTogether", label: "Yan yana (minTogether)", default: 0, options: [{ value: 0, label: "yok" }, { value: 2, label: "2" }, { value: 3, label: "3" }],
      toProp: (v) => (v ? v : undefined), toCode: (v) => (v ? `{${v}}` : null) },
    { key: "gapRule", label: "Tek boşluk kuralı (gapRule)", default: "off", options: [{ value: "off", label: "kapalı" }, { value: "warn", label: "uyar" }, { value: "block", label: "izin verme" }],
      toProp: (v) => (v === "off" ? undefined : v), toCode: { off: null } },
    { key: "legend", label: "Açıklama (legend)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "categories", label: "fiyatlar" }, { value: "states", label: "durumlar" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "all" ? undefined : v === "off" ? false : [v]), toCode: { all: null, off: "{false}", categories: "{[\"categories\"]}", states: "{[\"states\"]}" } },
    { key: "summary", label: "Özet ve toplam (summary)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "controls", label: "Yakınlaştırma düğmeleri (controls)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "fit", label: "yalnız sığdır" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "all" ? undefined : v === "off" ? false : ["fit"]), toCode: { all: null, off: "{false}", fit: "{[\"fit\"]}" } },
    { key: "minimap", label: "Mini harita (minimap)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "calm", label: "sakin (yalnız canlı değişim ve kayma)" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "calm" ? { select: false, enter: false } : undefined), toCode: { on: null, off: "{false}", calm: "{{ select: false, enter: false }}" } },
    { key: "palette", label: "Bölge renkleri (categories[].color)", default: "brand", options: [{ value: "brand", label: "HADİ renkleri" }, { value: "cat", label: "tema kategorileri" }], prop: false },
    { key: "color", label: "Seçili koltuk rengi (color)", default: "", options: [{ value: "", label: "vurgu" }, { value: "brand-pink", label: "pembe" }, { value: "brand-purple", label: "mor" }, { value: "success", label: "yeşil" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "label", label: "Erişilebilir ad (label)", default: "HADİ Sahnesi oturma planı", kind: "text" },
  ],
});

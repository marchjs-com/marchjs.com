import { definePlayground } from "../../spec.ts";

// every option is a real TreeSelect prop; `nodes` is required, so the IDE's bare component gets the sample company
export const TEAMS = [
  { id: "eng", label: "Mühendislik", children: [
    { id: "web", label: "Web", children: [{ id: "ayse", label: "Ayşe Kaya" }, { id: "mert", label: "Mert Demir" }, { id: "zeynep", label: "Zeynep Ak" }] },
    { id: "mobile", label: "Mobil", children: [{ id: "can", label: "Can Yıldız" }, { id: "elif", label: "Elif Şahin", disabled: true }] },
  ] },
  { id: "design", label: "Tasarım", children: [{ id: "deniz", label: "Deniz Arslan" }, { id: "ozan", label: "Ozan Çelik" }] },
  { id: "sales", label: "Satış", children: [{ id: "selin", label: "Selin Koç" }, { id: "emre", label: "Emre Aydın" }, { id: "ipek", label: "İpek Tan" }] },
];

type V = { multiple: boolean; cascade: boolean; leavesOnly: boolean; maxChips: number; search: boolean; clearable: boolean; size: string; motion: string; disabled: boolean };

export default definePlayground<V>({
  options: [
    { key: "multiple", label: "Çoklu seçim (multiple)", default: true, toProps: (v) => ({ nodes: TEAMS, multiple: v }), toCode: { true: "", false: null } },
    { key: "cascade", label: "Üst düğüm altını da işaretler (cascade)", default: true, visibleWhen: (v) => v.multiple, toCode: { true: null, false: "{false}" } },
    { key: "leavesOnly", label: "Yalnız yapraklar (leavesOnly)", default: true, visibleWhen: (v) => !v.multiple, toCode: { true: "", false: null } },
    { key: "maxChips", label: "Chip sayısı (maxChips)", default: 3, options: [1, 2, 3, 5], visibleWhen: (v) => v.multiple, toCode: (v) => (v === 3 ? null : `{${v}}`) },
    { key: "search", label: "Süzgeç (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "clearable", label: "Temizle düğmesi (clearable)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }] },
    { key: "motion", label: "Chip gelişi (motion)", default: "pop", options: [{ value: "pop", label: "zıplayarak" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], visibleWhen: (v) => v.multiple, toCode: { pop: null } },
    { key: "disabled", label: "Kapalı (disabled)", default: false, toCode: { true: "", false: null } },
  ],
  code: { props: { nodes: "{teams}", "bind:value": "{$people}" } },
});

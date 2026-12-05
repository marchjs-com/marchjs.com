import { definePlayground } from "../../spec.ts";

// every option is a real TransferList prop; `items` is required, so the IDE's bare component gets the sample cities
export const CITIES = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya", "Konya", "Trabzon", "Eskişehir", "Gaziantep", "Mardin"]
  .map((label, i) => ({ key: `c${i}`, label, disabled: label === "Mardin" }));

type V = { max: number; search: boolean; moveAll: boolean; reorder: boolean; size: string; motion: string; disabled: boolean };

export default definePlayground<V>({
  options: [
    { key: "max", label: "En çok (max)", default: 5, options: [{ value: 0, label: "sınırsız" }, { value: 3, label: "3" }, { value: 5, label: "5" }],
      toProps: (v) => ({ items: CITIES, max: v || undefined }), toCode: (v) => (v ? `{${v}}` : null) },
    { key: "search", label: "Arama (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "moveAll", label: "Hepsini taşı düğmeleri (moveAll)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "reorder", label: "Sürükle / Alt+ok ile sırala (reorder)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "size", label: "Satır boyutu (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }] },
    { key: "motion", label: "Kayma (motion)", default: "glide", options: [{ value: "glide", label: "kayarak" }, { value: "none", label: "hareketsiz" }], toCode: { glide: null, none: '"none"' } },
    { key: "disabled", label: "Kapalı (disabled)", default: false, toCode: { true: "", false: null } },
  ],
  code: { props: { items: "{cities}", "bind:value": "{$route}", labels: '{{ available: "Şehirler", chosen: "Rota" }}' } },
});

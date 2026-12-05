import { definePlayground } from "../../spec.ts";

// every option is a real Cascader prop; `options` is required, so the IDE's bare component gets the sample places
export const PLACES = [
  { value: "tr", label: "Türkiye", icon: "🇹🇷", children: [
    { value: "ist", label: "İstanbul", children: [{ value: "kadikoy", label: "Kadıköy" }, { value: "besiktas", label: "Beşiktaş" }, { value: "uskudar", label: "Üsküdar" }, { value: "sariyer", label: "Sarıyer" }] },
    { value: "ank", label: "Ankara", children: [{ value: "cankaya", label: "Çankaya" }, { value: "kecioren", label: "Keçiören" }] },
    { value: "izm", label: "İzmir" },
    { value: "ant", label: "Antalya" },
  ] },
  { value: "de", label: "Almanya", icon: "🇩🇪", children: [{ value: "ber", label: "Berlin", isLeaf: true }, { value: "muc", label: "Münih", isLeaf: true }] },
  { value: "jp", label: "Japonya", icon: "🇯🇵", disabled: true, isLeaf: true },
];

type V = { changeOnSelect: boolean; expandTrigger: string; search: boolean; separator: string; clearable: boolean; size: string; motion: string; disabled: boolean };

export default definePlayground<V>({
  options: [
    { key: "changeOnSelect", label: "Her düzey seçilebilir (changeOnSelect)", default: false, toProps: (v) => ({ options: PLACES, changeOnSelect: v }), toCode: { true: "", false: null } },
    { key: "expandTrigger", label: "Sonraki sütunu açan (expandTrigger)", default: "hover", options: [{ value: "hover", label: "üstüne gelmek" }, { value: "click", label: "tıklamak" }], toCode: { hover: null, click: '"click"' } },
    { key: "search", label: "Arama (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "separator", label: "Ayırıcı (separator)", default: " / ", options: [{ value: " / ", label: "/" }, { value: " › ", label: "›" }, { value: ", ", label: "virgül" }], toCode: (v) => (v === " / " ? null : JSON.stringify(v)) },
    { key: "clearable", label: "Temizle düğmesi (clearable)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }] },
    { key: "motion", label: "Sütun gelişi (motion)", default: "slide", options: [{ value: "slide", label: "kayarak" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], toCode: { slide: null } },
    { key: "disabled", label: "Kapalı (disabled)", default: false, toCode: { true: "", false: null } },
  ],
  code: { props: { options: "{places}", "bind:value": "{$where}", load: "{loadDistricts}" } },
});

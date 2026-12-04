import { definePlayground } from "../../spec.ts";

export interface Values { debounce: number; minChars: number; limit: number; recent: boolean; highlight: boolean; icon: boolean; disabled: boolean; motion: string; placeholder: string; latency: number }

export default definePlayground<Values>({
  options: [
    { key: "debounce", label: "Bekleme (debounce)", default: 300, min: 0, max: 800, step: 50, unit: "ms", toCode: (v) => (v === 300 ? null : `{${v}}`) },
    { key: "minChars", label: "En az harf (minChars)", default: 2, options: [1, 2, 3], toCode: (v) => (v === 2 ? null : `{${v}}`) },
    { key: "limit", label: "En fazla öneri (limit)", default: 8, options: [3, 5, 8], toCode: (v) => (v === 8 ? null : `{${v}}`) },
    { key: "recent", label: "Son seçimler (recent)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "highlight", label: "Eşleşmeyi vurgula (highlight)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "icon", label: "İğne ikonu (icon)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "disabled", label: "Devre dışı (disabled)", default: false },
    { key: "motion", label: "Animasyon (motion)", default: "rise", options: [{ value: "rise", label: "sırayla yüksel" }, { value: "fade", label: "belir" }, { value: "pop", label: "büyü" }, { value: "none", label: "kapalı" }],
      toProp: (v) => (v === "none" ? false : v), toCode: { rise: null, none: "{false}" } },
    { key: "placeholder", label: "Yer tutucu (placeholder)", default: "Mekân, cadde ya da semt ara", kind: "text" },
    // the fake service's answer time: an option of the stage, not of the component
    { key: "latency", label: "Örnek servis gecikmesi", default: 450, min: 0, max: 1500, step: 50, unit: "ms", prop: false },
  ],
});

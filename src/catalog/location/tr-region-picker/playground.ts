import { definePlayground } from "../../spec.ts";

export interface Values { levels: number; layout: string; reveal: boolean; showPlate: boolean; required: boolean; disabled: boolean; motion: string; placeholder: string }

export default definePlayground<Values>({
  options: [
    { key: "levels", label: "Düzey sayısı (levels)", default: 3, options: [{ value: 2, label: "il + ilçe" }, { value: 3, label: "il + ilçe + mahalle" }], toCode: (v) => `{${v}}` },
    { key: "layout", label: "Yerleşim (layout)", default: "row", options: [{ value: "row", label: "yan yana" }, { value: "column", label: "alt alta" }, { value: "compact", label: "tek alan" }], toCode: { row: null } },
    { key: "reveal", label: "Sırayla göster (reveal)", default: false },
    { key: "showPlate", label: "Plaka kodu (showPlate)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "required", label: "Zorunlu (required)", default: true },
    { key: "disabled", label: "Devre dışı (disabled)", default: false },
    { key: "motion", label: "Animasyon (motion)", default: "rise", options: [{ value: "rise", label: "yüksel" }, { value: "fade", label: "belir" }, { value: "pop", label: "büyü" }, { value: "slide", label: "kay" }, { value: "none", label: "kapalı" }],
      toProp: (v) => (v === "none" ? false : v), toCode: { rise: null, none: "{false}" } },
    { key: "placeholder", label: "İl yer tutucusu (placeholders.il)", default: "İl seç ya da plaka yaz", kind: "text", prop: "placeholders",
      toProp: (v) => ({ il: v }), toCode: (v) => (v ? `{{ il: ${JSON.stringify(v)} }}` : null) },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { placement: string; motion: string; roll: boolean; selectAll: boolean; many: boolean; lasso: boolean }

export default definePlayground<Values>({
  options: [
    // count is required: the IDE's bare component shows three selected items
    { key: "placement", label: "Yerleşim (placement)", default: "floating", options: [{ value: "floating", label: "yüzen" }, { value: "inline", label: "şerit" }], toCode: { floating: null },
      toProps: (v) => ({ placement: v, count: 3, total: 12 }) },
    { key: "motion", label: "Geliş (motion)", default: "slide", options: [{ value: "slide", label: "kayarak" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], toCode: { slide: null } },
    { key: "roll", label: "Dönen sayı (roll)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "selectAll", label: "Tümünü seç (onSelectAll)", default: true, prop: "onSelectAll", toCode: { true: "{selectAll}", false: null } },
    { key: "many", label: "Çok eylem: taşanlar menüye (actions)", default: false, prop: false },
    { key: "lasso", label: "Kementle seçim (march/behaviors/lasso)", default: true, prop: false },
  ],
  code: { props: { count: "{$sel.length}", total: "{files.length}", actions: "{actions}", onClear: "{() => $sel = []}" } },
});

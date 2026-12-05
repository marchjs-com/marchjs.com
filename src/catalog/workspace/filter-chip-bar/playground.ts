import { definePlayground } from "../../spec.ts";

interface Values { multiple: boolean; removable: boolean; selectedFirst: boolean; overflow: string; counts: boolean; size: string; motion: boolean }

const SAMPLE = [{ value: "open", label: "Açık", count: 12 }, { value: "mine", label: "Bana atanan", count: 4 }, { value: "urgent", label: "Acil", count: 2 }];

export default definePlayground<Values>({
  options: [
    { key: "multiple", label: "Çoklu seçim (multiple)", default: true, toCode: { true: null, false: "{false}" },
      // options is required: the IDE's bare component gets three sample filters
      toProps: (v) => ({ multiple: v, options: SAMPLE }) },
    { key: "removable", label: "Kaldırılabilir (removable)", default: true },
    { key: "selectedFirst", label: "Seçililer başa (selectedFirst)", default: false },
    { key: "overflow", label: "Taşma (overflow)", default: "scroll", options: [{ value: "scroll", label: "kaydır" }, { value: "wrap", label: "alt satır" }, { value: "menu", label: "+N menü" }], toCode: { scroll: null, menu: { overflow: "\"menu\"", max: "{4}" } } },
    { key: "counts", label: "Sayılar (counts)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "size", label: "Boyut (size)", default: "md", options: ["sm", "md"], toCode: { md: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:value": "{$filters}", options: "{filters}" } },
});

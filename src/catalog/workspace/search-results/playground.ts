import { definePlayground } from "../../spec.ts";

interface Values { types: boolean; grouped: boolean; saved: boolean; highlight: boolean; wait: number; searchBox: boolean; motion: boolean }

const SAMPLE = [{ id: "1", title: "Faturamı nasıl indiririm?", snippet: "Faturalar sayfasından PDF olarak indirin.", type: "doc" }, { id: "2", title: "Fatura adresi", snippet: "Adresi değiştirme.", type: "thread" }];

export default definePlayground<Values>({
  options: [
    { key: "types", label: "Tür sekmeleri (types)", default: true, toCode: { true: "{types}", false: null },
      toProps: (v) => ({ query: "fatura", results: SAMPLE, ...(v ? { types: [{ value: "doc", label: "Makaleler" }, { value: "thread", label: "Topluluk" }] } : {}) }) },
    { key: "grouped", label: "Gruplar (grouped)", default: false },
    { key: "saved", label: "Kayıtlı aramalar (saved)", default: true, toCode: { true: { saved: "{$saved}", onSave: "{save}" }, false: null }, toProps: (v) => (v ? { saved: ["iade"], onSave: () => undefined } : {}) },
    { key: "highlight", label: "Eşleşmeleri işaretle (highlight)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "wait", label: "Arama süresi", default: 400, min: 0, max: 1500, step: 100, unit: "ms", prop: false },
    { key: "searchBox", label: "Arama alanı (searchBox)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:query": "{$q}", onSearch: "{run}", results: "{$hits}", loading: "{$busy}", vocabulary: "{words}" } },
});

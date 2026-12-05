import { definePlayground } from "../../spec.ts";

interface Values { groupBy: string; selection: string; index: boolean; sortable: boolean; collapsible: boolean; counts: boolean; size: string; motion: boolean }

const SAMPLE = [{ id: "1", title: "Ayşe" }, { id: "2", title: "Ali" }, { id: "3", title: "Burak" }, { id: "4", title: "Zeynep" }];

export default definePlayground<Values>({
  options: [
    { key: "groupBy", label: "Gruplama (groupBy)", default: "letter", options: [{ value: "letter", label: "ilk harf" }, { value: "team", label: "ekip" }],
      toCode: { letter: null, team: "{(p) => p.team}" }, toProps: () => ({ items: SAMPLE }) },
    { key: "selection", label: "Seçim (selection)", default: "multiple", options: [{ value: "none", label: "yok" }, { value: "single", label: "tek" }, { value: "multiple", label: "çoklu" }], toCode: { none: null } },
    { key: "index", label: "A–Z rayı (index)", default: true, visibleWhen: (v) => v.groupBy === "letter" },
    { key: "sortable", label: "Sürükle bırak (sortable)", default: true, visibleWhen: (v) => v.groupBy === "team" },
    { key: "collapsible", label: "Katlanır başlıklar (collapsible)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "counts", label: "Sayılar (counts)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "size", label: "Satır boyutu (size)", default: "md", options: ["sm", "md", "lg"], toCode: { md: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { items: "{people}" } },
});

import { definePlayground } from "../../spec.ts";

interface Values { scenario: string; view: string; sections: string; motion: boolean; ownLabels: boolean; historyLimit: number }

export default definePlayground<Values>({
  options: [
    // the repository the card starts from (an option of the demo, not a prop)
    { key: "scenario", label: "Depo", default: "changes", prop: false, options: [
      { value: "changes", label: "değişiklikler var" }, { value: "conflict", label: "birleştirmede çakışma" },
      { value: "clean", label: "temiz" }, { value: "empty", label: "depo yok" }] },
    { key: "view", label: "İlk bölüm", default: "changes", options: [
      { value: "changes", label: "değişiklikler" }, { value: "history", label: "geçmiş" }, { value: "branches", label: "dallar" }, { value: "stashes", label: "raf" }] },
    { key: "sections", label: "Bölümler", default: "all", prop: "views", options: [{ value: "all", label: "hepsi" }, { value: "work", label: "değişiklik + geçmiş" }, { value: "changes", label: "yalnız değişiklik" }],
      toCode: { all: null, work: `{["changes", "history"]}`, changes: `{["changes"]}` },
      toProp: (x) => (x === "work" ? ["changes", "history"] : x === "changes" ? ["changes"] : undefined) },
    { key: "historyLimit", label: "Geçmişte ilk yüklenen", default: 200, options: [{ value: 3, label: "3" }, { value: 50, label: "50" }, { value: 200, label: "200" }] },
    { key: "motion", label: "Hareket", default: true },
    { key: "ownLabels", label: "Türkçe metinler (labels)", default: false, prop: "labels",
      toCode: { true: `{{ changes: "Değişiklikler", history: "Geçmiş", commit: "Commit" }}`, false: null },
      toProp: (x) => (x ? { changes: "Değişiklikler", history: "Geçmiş", branches: "Dallar", stashes: "Rafa kalkanlar", commit: "Commit" } : undefined) },
  ],
});

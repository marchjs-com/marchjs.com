import { definePlayground } from "../../spec.ts";

interface Values { debounce: number; minLength: number; accept: string; wordKey: boolean; source: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "source", label: "Öneri kaynağı (suggest)", default: "replies", options: [{ value: "replies", label: "kayıtlı yanıtlar" }, { value: "words", label: "kelime tamamlama" }], prop: "suggest",
      toCode: { replies: "{({ before }) => replies.find((r) => r.startsWith(before))?.slice(before.length)}", words: "{({ before }) => completeWord(before)}" } },
    { key: "debounce", label: "Yazmaya ara verince sor (debounce)", default: 250, min: 0, max: 1000, step: 50, unit: "ms", toCode: (v) => (v === 250 ? null : `{${v}}`) },
    { key: "minLength", label: "En az karakter (minLength)", default: 1, min: 1, max: 6, step: 1, toCode: (v) => (v === 1 ? null : `{${v}}`) },
    { key: "accept", label: "Alma tuşları (acceptKeys)", default: "both", options: [{ value: "both", label: "Tab ve →" }, { value: "tab", label: "yalnız Tab" }],
      prop: "acceptKeys", toCode: { both: null, tab: "{[\"Tab\"]}" } },
    { key: "wordKey", label: "Ctrl+→ bir kelime alır (wordKey)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Animasyon (motion)", default: "blur", options: [{ value: "blur", label: "bulanıktan" }, { value: "fade", label: "solarak" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { blur: null, off: "{false}" } },
  ],
  code: (v) => `ghostText(field, {
  suggest: ${v.source === "words" ? "({ before }) => completeWord(before)" : "({ before }) => replies.find((r) => r.startsWith(before))?.slice(before.length)"},${v.debounce !== 250 ? `\n  debounce: ${v.debounce},` : ""}${v.minLength !== 1 ? `\n  minLength: ${v.minLength},` : ""}${v.accept === "tab" ? "\n  acceptKeys: [\"Tab\"]," : ""}${v.wordKey ? "" : "\n  wordKey: false,"}${v.motion === "off" ? "\n  motion: false," : v.motion === "fade" ? "\n  motion: \"fade\"," : ""}
})`,
});

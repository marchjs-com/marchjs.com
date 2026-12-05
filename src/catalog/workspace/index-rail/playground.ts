import { definePlayground } from "../../spec.ts";

interface Values { alphabet: string; onlyAvailable: boolean; hash: boolean; bubble: boolean; compact: string; haptic: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    { key: "alphabet", label: "Alfabe (letters)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "İngilizce" }, { value: "es", label: "İspanyolca" }],
      toCode: { tr: null, en: "{alphabetOf(\"en\")}", es: "{alphabetOf(\"es\")}" }, prop: "letters", toProp: (v) => [...(v === "tr" ? "ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ" : v === "es" ? "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ")] },
    { key: "onlyAvailable", label: "Boş harfleri soluklaştır (available)", default: true, prop: "available", toCode: { true: "{letters}", false: null }, toProp: (v) => (v ? ["A", "B", "C", "M", "S", "Z"] : undefined) },
    { key: "hash", label: "Rakamlar için # (hash)", default: true },
    { key: "bubble", label: "Balon (bubble)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "compact", label: "Noktalara katla (compact)", default: "auto", options: [{ value: "auto", label: "otomatik" }, { value: "on", label: "hep" }, { value: "off", label: "hiç" }],
      toCode: { auto: null, on: "", off: "{false}" }, toProp: (v) => (v === "auto" ? "auto" : v === "on") },
    { key: "haptic", label: "Dokunsal tık (haptic)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  stage: "center",
  code: { props: { onPick: "{(l) => jump(l)}" } },
});

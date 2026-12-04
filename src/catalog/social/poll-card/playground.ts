import { definePlayground } from "../../spec.ts";

interface Values { question: string; multiple: boolean; results: string; quiz: boolean; closed: boolean; live: boolean; color: string; motion: boolean }

// MarchIDE: the raw PollCard needs its options; three answers with votes
const options = [{ id: "sea", label: "Deniz kenarı", votes: 14 }, { id: "forest", label: "Orman yürüyüşü", votes: 9 }, { id: "city", label: "Müze turu", votes: 5 }];

export default definePlayground<Values>({
  stage: "center",
  code: { props: { options: "{$options}", "bind:voted": "{$mine}" } },
  options: [
    // question and options are required: the bare PollCard in MarchIDE gets both from here
    { key: "question", label: "Soru (question)", default: "Hafta sonu nereye gidelim?", kind: "text", toProps: (x) => ({ question: x, options }) },
    { key: "multiple", label: "Çoklu seçim (multiple)", default: false },
    { key: "results", label: "Sonuçlar (results)", default: "after-vote", options: [{ value: "after-vote", label: "oy verince" }, { value: "always", label: "her zaman" }, { value: "never", label: "yalnız toplam" }] },
    { key: "quiz", label: "Test modu (correct)", default: false, prop: "correct", toCode: { true: '"forest"', false: null }, toProp: (x) => (x ? "forest" : undefined) },
    { key: "closed", label: "Oylama bitti (closed)", default: false },
    { key: "live", label: "Canlı oylar", default: true, prop: false },
    { key: "color", label: "Çubuk rengi (color)", default: "primary", options: [{ value: "primary", label: "tema" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-green", label: "yeşil" }, { value: "brand-purple", label: "mor" }], toCode: { primary: null } },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

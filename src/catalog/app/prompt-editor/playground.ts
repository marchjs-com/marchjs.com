import { definePlayground } from "../../spec.ts";

interface Values { variants: number; diff: boolean; systemSection: boolean; templates: boolean; tokens: boolean; mono: boolean; rows: number; speed: number; motion: string }

const LABELS = ["Kesin", "Yaratıcı", "Kısa"];

export default definePlayground<Values>({
  options: [
    { key: "variants", label: "Çıktı sütunları (variants)", default: 2, options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 3, label: "3" }],
      toProp: (v) => LABELS.slice(0, Number(v)).map((label, i) => ({ id: String(i), label })),
      toCode: (v) => `{${JSON.stringify(LABELS.slice(0, Number(v)).map((label, i) => ({ id: String(i), label })))}}` },
    { key: "speed", label: "Çalıştırma hızı (run: yerel demo modeli)", default: 30, min: 5, max: 120, step: 5, unit: "ms / kelime", prop: "run",
      toProp: (v) => async function* ({ user, signal }: { user: string; signal: AbortSignal }) {
        for (const w of `Yerel demo yanıtı: ${user}`.split(/(?<=\s)/)) { if (signal.aborted) return; yield w; await new Promise((r) => setTimeout(r, Number(v))); }
      },
      toCode: () => "{run}" },
    { key: "diff", label: "Farkları işaretle (diff)", default: true, visibleWhen: (v) => v.variants > 1 },
    { key: "systemSection", label: "Sistem bölümü (systemSection)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "templates", label: "Kayıtlı şablonlar (templates)", default: true,
      toProp: (v) => (v ? [{ id: "t1", name: "Ürün açıklaması", user: "{{urun}} için kısa bir açıklama yaz." }] : undefined), toCode: { true: "{$templates}", false: null } },
    { key: "tokens", label: "Karakter ve token sayacı (countTokens)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
    { key: "mono", label: "Eş aralıklı yazı (mono)", default: false },
    { key: "rows", label: "Satır sayısı (rows)", default: 3, min: 2, max: 10, step: 1, toCode: (v) => (v === 4 ? null : `{${v}}`) },
    { key: "motion", label: "Animasyon (motion)", default: "pop", options: [{ value: "pop", label: "açık" }, { value: "off", label: "kapalı" }], toProp: (v) => (v === "off" ? false : v), toCode: { pop: null, off: "{false}" } },
  ],
});

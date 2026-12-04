import { definePlayground } from "../../spec.ts";

interface Values { risk: string; changes: string; editable: boolean; note: boolean; allowAlways: boolean; timeout: number; warning: boolean; previewOpen: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "risk", label: "Risk (risk)", default: "medium", options: [{ value: "low", label: "düşük" }, { value: "medium", label: "orta" }, { value: "high", label: "yüksek" }] },
    { key: "changes", label: "Neler değişecek (changes)", default: "diff", options: [{ value: "diff", label: "satır farkı" }, { value: "list", label: "liste" }, { value: "json", label: "parametreler (JSON)" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "diff" ? { before: "Konu: Kış indirimi", after: "Konu: Kış indirimi son gün!" } : v === "list" ? ["3 müşteriye e-posta gider"] : v === "none" ? false : undefined),
      toCode: { diff: "{{ before: draft, after: final }}", list: "{[\"3 müşteriye e-posta gider\", \"İndirim kodu oluşturulur\"]}", json: null, none: "{false}" } },
    { key: "previewOpen", label: "Önizleme açık başlasın (previewOpen)", default: true, visibleWhen: (v) => v.changes !== "none", toCode: { true: null, false: "{false}" } },
    { key: "editable", label: "Düzenlenebilir parametreler (editable)", default: true, toProp: (v) => (v ? ["konu", "indirim"] : undefined), toCode: { true: "{[\"konu\", \"indirim\"]}", false: null } },
    { key: "note", label: "Asistana not alanı (note)", default: false },
    { key: "allowAlways", label: "\"Bu oturumda hep izin ver\" (allowAlways)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "timeout", label: "Kendiliğinden reddet (timeout; 0 = yok)", default: 0, min: 0, max: 60, step: 5, unit: "sn", toProp: (v) => (Number(v) || undefined), toCode: (v) => (Number(v) ? `{${v}}` : null) },
    { key: "warning", label: "Uyarı satırı (warning)", default: false, toProp: (v) => (v ? "Gönderilen e-posta geri alınamaz." : undefined), toCode: { true: "\"Gönderilen e-posta geri alınamaz.\"", false: null } },
    { key: "motion", label: "Animasyon (motion)", default: "rise", options: [{ value: "rise", label: "yükselerek" }, { value: "fade", label: "solarak" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { rise: null, off: "{false}" } },
  ],
  code: { props: { request: "{req}", onDecide: "{(d) => resolve(d)}" } },
});

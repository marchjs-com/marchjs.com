import { definePlayground } from "../../spec.ts";

interface Values { confirmWith: string; reasons: boolean; feedback: boolean; confirmDialog: boolean; graceDays: number; exportFirst: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "confirmWith", label: "Yazılacak onay (confirmWith)", default: "word", options: [{ value: "word", label: "SİL sözcüğü" }, { value: "email", label: "e-posta" }],
      toCode: { word: null, email: "{user.email}" }, toProp: (v) => (v === "email" ? "deniz@ornek.com" : undefined) },
    { key: "reasons", label: "Ayrılma nedeni (reasons)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "feedback", label: "Geri bildirim alanı (feedback)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "confirmDialog", label: "Son onay penceresi (confirmDialog)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "graceDays", label: "Bekleme süresi (graceDays)", default: 30, min: 1, max: 90, step: 1, unit: "gün", toCode: (v) => (v === 30 ? null : `{${v}}`) },
    { key: "exportFirst", label: "Önce verilerini indir (onExport)", default: true, prop: "onExport", toCode: { true: "{openExport}", false: null } },
    { key: "motion", label: "Geliş (motion)", default: "rise", options: [{ value: "rise", label: "yükselerek" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], toCode: { rise: null } },
  ],
  code: { props: { onDelete: "{(r) => api.scheduleDeletion(r)}", onCancelDeletion: "{() => api.cancelDeletion()}" } },
});

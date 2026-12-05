import { definePlayground } from "../../spec.ts";

interface Values { state: string; history: boolean; cancel: boolean; etaHours: number; legal: boolean; motion: string }

const SAMPLE = [
  { id: "profile", label: "Profil", size: 48_000, required: true },
  { id: "messages", label: "Mesajlar", size: 184_000_000 },
  { id: "photos", label: "Fotoğraflar", size: 2_600_000_000 },
];

export default definePlayground<Values>({
  options: [
    // categories is required: the IDE's bare component gets three sample categories
    { key: "state", label: "Başlangıç durumu (request)", default: "none", prop: "request",
      options: [{ value: "none", label: "yeni" }, { value: "preparing", label: "hazırlanıyor" }, { value: "ready", label: "hazır" }, { value: "expired", label: "süresi doldu" }, { value: "failed", label: "başarısız" }],
      toCode: { none: null, preparing: "{$req}", ready: "{$req}", expired: "{$req}", failed: "{$req}" },
      toProps: (v) => ({ categories: SAMPLE, request: v === "ready" ? { status: "ready", size: 2_790_000_000, format: "json", expiresAt: Date.now() + 7 * 864e5 } : v === "none" ? undefined : { status: v === "expired" ? "expired" : v, progress: v === "preparing" ? 0.4 : undefined } }) },
    { key: "history", label: "Önceki istekler (history)", default: true, toCode: { true: "{past}", false: null } },
    { key: "cancel", label: "İptal düğmesi (onCancel)", default: true, toCode: { true: "{(r) => api.cancelExport(r.id)}", false: null } },
    { key: "etaHours", label: "Genelde süren saat (etaHours)", default: 24, min: 1, max: 72, step: 1, unit: "sa", toCode: (v) => (v === 24 ? null : `{${v}}`) },
    { key: "legal", label: "Yasal not (legal)", default: true, toCode: { true: "{<p>KVKK md. 11 …</p>}", false: null } },
    { key: "motion", label: "Geliş (motion)", default: "rise", options: [{ value: "rise", label: "yükselerek" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], toCode: { rise: null } },
  ],
  code: { props: { categories: "{categories}", onRequest: "{(choice) => api.requestExport(choice)}", onDownload: "{(r) => api.download(r.id)}" } },
});

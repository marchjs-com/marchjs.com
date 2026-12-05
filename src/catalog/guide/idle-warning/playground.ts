import { definePlayground } from "../../spec.ts";

interface Values { timeout: number; countdown: number; ring: boolean; color: string; signOut: boolean; stayFails: boolean; title: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "timeout", label: "Hareketsizlik süresi (timeout)", default: 5, min: 3, max: 60, step: 1, unit: "sn", toProp: (v) => Number(v) * 1000, toCode: (v) => `{${Number(v) * 1000}}` },
    { key: "countdown", label: "Geri sayım (countdown)", default: 20, min: 5, max: 90, step: 5, unit: "sn", toProp: (v) => Number(v) * 1000, toCode: (v) => (v === 60 ? null : `{${Number(v) * 1000}}`) },
    { key: "ring", label: "Geri sayım halkası (ring)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "color", label: "Halka rengi (color)", default: "warn", options: [{ value: "warn", label: "uyarı" }, { value: "danger", label: "tehlike" }, { value: "primary", label: "vurgu" }], visibleWhen: (v) => v.ring, toCode: { warn: null } },
    { key: "signOut", label: "Şimdi çıkış düğmesi (onSignOut)", default: true, toProp: (v) => (v ? () => undefined : undefined), toCode: { true: "{signOut}", false: null } },
    { key: "stayFails", label: "Oturum yenileme başarısız (onStay reddeder)", default: false, prop: false },
    { key: "title", label: "Başlık (labels.title)", default: "", kind: "text", prop: "labels",
      toProp: (v) => (v ? { title: String(v) } : undefined), toCode: (v) => (v ? `{{ title: ${JSON.stringify(String(v))} }}` : null) },
    { key: "motion", label: "Hareket (motion)", default: "scale", options: [{ value: "scale", label: "büyüyerek" }, { value: "rise", label: "yükselerek" }, { value: "fade", label: "solarak" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { scale: null, off: "{false}" } },
  ],
  code: { props: { onStay: "{() => api.refresh()}", onTimeout: "{signOut}" } },
});

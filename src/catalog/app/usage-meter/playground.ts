import { definePlayground } from "../../spec.ts";

interface Values { variant: string; size: string; warn: number; danger: number; showPercent: boolean; legend: boolean; remaining: boolean; upgrade: string; resets: boolean; color: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "bar", options: [{ value: "bar", label: "çubuk" }, { value: "ring", label: "halka" }], toCode: { bar: null } },
    { key: "size", label: "Boyut (size)", default: "md", options: ["sm", "md", "lg"], toCode: { md: null } },
    { key: "warn", label: "Uyarı eşiği (thresholds[0])", default: 75, min: 10, max: 95, step: 5, unit: "%", prop: "thresholds",
      toProp: (v, all) => [Number(v), Math.max(Number(v) + 1, Number(all.danger))], toCode: (v, all) => (v === 75 && all.danger === 90 ? null : `{[${v}, ${all.danger}]}`) },
    { key: "danger", label: "Tehlike eşiği (thresholds[1])", default: 90, min: 20, max: 100, step: 5, unit: "%", prop: false },
    { key: "showPercent", label: "Yüzde (showPercent)", default: false },
    { key: "legend", label: "Parça açıklaması (legend)", default: true, visibleWhen: (v) => v.variant === "bar", toCode: { true: null, false: "{false}" } },
    { key: "remaining", label: "Kalan / aşan satırı (remaining)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "upgrade", label: "Yükseltme düğmesi (upgrade)", default: "always", options: [{ value: "always", label: "her zaman" }, { value: "warn", label: "uyarıdan sonra" }, { value: "danger", label: "tehlikede" }, { value: "never", label: "yok" }],
      toProp: (v) => (v === "never" ? false : v), toCode: { always: null, never: "{false}" } },
    { key: "resets", label: "Sıfırlanma tarihi (resetsAt)", default: true, toProp: (v) => (v ? new Date(Date.now() + 9 * 864e5) : undefined), toCode: { true: "{nextMonth}", false: null } },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "vurgu" }, { value: "brand-green", label: "yeşil" }, { value: "brand-orange", label: "turuncu" }, { value: "info", label: "bilgi" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "motion", label: "Animasyon (motion)", default: "spring", options: [{ value: "spring", label: "yay" }, { value: "soft", label: "yumuşak" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "soft" ? { stiffness: 60, damping: 18 } : true), toCode: { spring: null, off: "{false}", soft: "{{ stiffness: 60, damping: 18 }}" } },
  ],
});

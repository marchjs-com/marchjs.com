import { definePlayground } from "../../spec.ts";

interface Values { tone: string; size: string; threshold: number; fail: boolean; resetAfter: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "tone", label: "Renk (tone)", default: "primary", options: [{ value: "primary", label: "ana" }, { value: "success", label: "başarı" }, { value: "danger", label: "tehlike" }], toCode: { primary: null } },
    { key: "size", label: "Boyut (size)", default: "md", options: ["sm", "md", "lg"], toCode: { md: null } },
    { key: "threshold", label: "Eşik (threshold)", default: 90, min: 50, max: 100, step: 5, unit: "%", toCode: (v) => (v === 90 ? null : `{${Number(v) / 100}}`), toProp: (v) => Number(v) / 100 },
    { key: "fail", label: "Ödeme reddedilsin (onConfirm reddeder)", default: false, prop: false },
    { key: "resetAfter", label: "Başarıdan sonra başa dön (resetAfter)", default: false, toCode: { true: "{2500}", false: null }, toProp: (v) => (v ? 2500 : undefined) },
    { key: "motion", label: "Geri yaylanma (motion)", default: "spring", options: [{ value: "spring", label: "yaylı" }, { value: "none", label: "hareketsiz" }], toCode: { spring: null } },
  ],
  code: { props: { labels: '{{ label: "Ödemek için kaydır" }}', onConfirm: "{() => api.pay(cart)}" } },
});

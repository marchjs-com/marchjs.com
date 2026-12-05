import { definePlayground } from "../../spec.ts";

interface Values { variant: string; tone: string; duration: number; fail: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "fill", options: [{ value: "fill", label: "dolgu" }, { value: "ring", label: "halka" }], toCode: { fill: null },
      toProps: (v) => ({ variant: v, icon: "lucide:trash-2" }) },
    { key: "tone", label: "Renk (tone)", default: "danger", options: [{ value: "danger", label: "tehlike" }, { value: "primary", label: "ana" }, { value: "success", label: "başarı" }] },
    { key: "duration", label: "Basılı tutma süresi (duration)", default: 1200, min: 500, max: 3000, step: 100, unit: "ms", toCode: (v) => (v === 1200 ? null : `{${v}}`) },
    { key: "fail", label: "Sunucu hata versin (onConfirm reddeder)", default: false, prop: false },
    { key: "motion", label: "Geri yaylanma (motion)", default: "spring", options: [{ value: "spring", label: "yaylı" }, { value: "none", label: "hareketsiz" }], toCode: { spring: null } },
  ],
  code: { props: { icon: '"lucide:trash-2"', onConfirm: "{() => api.deleteProject(id)}" }, children: "Silmek için basılı tut" },
});

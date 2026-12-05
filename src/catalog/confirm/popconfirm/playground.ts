import { definePlayground } from "../../spec.ts";

interface Values { tone: string; placement: string; description: boolean; icon: boolean; fail: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // the IDE's bare component needs a trigger and a question
    { key: "tone", label: "Renk (tone)", default: "danger", options: [{ value: "danger", label: "tehlike" }, { value: "primary", label: "ana" }],
      toProps: (v) => ({ tone: v, trigger: "Sil", title: "Yorum silinsin mi?" }) },
    { key: "placement", label: "Yön (placement)", default: "top", options: [{ value: "top", label: "üst" }, { value: "bottom", label: "alt" }, { value: "bottom-end", label: "alt-son" }, { value: "top-start", label: "üst-baş" }], toCode: { top: null } },
    { key: "description", label: "Açıklama satırı (description)", default: true, toCode: { true: '"Yanıtlar konuşmada kalır."', false: null }, toProp: (v) => (v ? "Yanıtlar konuşmada kalır." : undefined) },
    { key: "icon", label: "Simge (icon)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "fail", label: "Sunucu hata versin (onConfirm reddeder)", default: false, prop: false },
    { key: "motion", label: "Giriş (motion)", default: "scale", options: [{ value: "scale", label: "büyüyerek" }, { value: "fade", label: "solarak" }, { value: "rise", label: "yükselerek" }, { value: "none", label: "hareketsiz" }], toCode: { scale: null } },
  ],
  code: { props: { title: '"Yorum silinsin mi?"', onConfirm: "{() => api.removeComment(c.id)}" }, children: '<IconButton icon="lucide:trash-2" label="Yorumu sil" />' },
});

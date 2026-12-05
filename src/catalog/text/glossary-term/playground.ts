import { definePlayground } from "../../spec.ts";

interface Values { definition: string; variant: string; placement: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "definition", label: "Tanım (definition, son terim)", default: "Haftada bir e-posta almayı kabul etmek; istediğiniz an bırakabilirsiniz.", kind: "text" },
    { key: "variant", label: "Görünüm (variant)", default: "dotted", options: [{ value: "dotted", label: "noktalı" }, { value: "underline", label: "alt çizgi" }, { value: "highlight", label: "vurgulu" }, { value: "plain", label: "düz" }], toCode: { dotted: null } },
    { key: "placement", label: "İpucu yönü (placement)", default: "top", options: [{ value: "top", label: "üst" }, { value: "bottom", label: "alt" }], toCode: { top: null } },
    { key: "motion", label: "Giriş (motion)", default: "scale", options: [{ value: "scale", label: "büyüyerek" }, { value: "fade", label: "solarak" }, { value: "none", label: "yok" }], toCode: { scale: null } },
  ],
  code: { children: "abone" },
});

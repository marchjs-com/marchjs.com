import { definePlayground } from "../../spec.ts";

interface Values { show: string; label: string; icon: boolean; tone: string; placement: string; motion: boolean }

export default definePlayground<Values>({
  code: { props: { onClick: "{follower.back}" } },
  options: [
    { key: "show", label: "Ne zaman (show)", default: "always", options: [{ value: "always", label: "hep (inceleme)" }, { value: "auto", label: "kaydırınca" }],
      toProp: (v) => v === "always", toCode: { always: "{true}", auto: "{() => !follower.following()}" } },
    { key: "label", label: "Metin (label)", default: "Şimdiye dön", kind: "text", toCode: (v) => (v === "Şimdiye dön" ? null : JSON.stringify(v)) },
    { key: "icon", label: "Ok (icon)", default: true, toProp: (v) => (v ? undefined : false), toCode: (v) => (v ? null : "{false}") },
    { key: "tone", label: "Ton (tone)", default: "primary", options: [{ value: "primary", label: "vurgu" }, { value: "neutral", label: "nötr" }, { value: "success", label: "yeşil" }, { value: "info", label: "bilgi" }],
      toCode: { primary: null } },
    { key: "placement", label: "Yer (placement)", default: "bottom", options: [{ value: "bottom", label: "altta" }, { value: "top", label: "üstte" }, { value: "inline", label: "akışta" }],
      toCode: { bottom: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: (v) => (v ? null : "{false}") },
  ],
});

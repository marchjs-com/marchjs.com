import { definePlayground } from "../../spec.ts";

interface Values { inline: boolean; startAt: boolean; pick: boolean; copy: boolean; native: boolean; qr: boolean; label: string; placement: string; motion: boolean }

export default definePlayground<Values>({
  code: { props: { player: "{player}" } },
  options: [
    { key: "inline", label: "Yerinde panel (inline)", default: false, toCode: { true: "", false: null } },
    { key: "label", label: "Düğme metni (trigger)", default: "Anı paylaş", kind: "text", prop: "trigger", visibleWhen: (v) => !v.inline, toCode: (v) => (v === "Anı paylaş" ? null : JSON.stringify(v)) },
    { key: "placement", label: "Panelin yeri (placement)", default: "bottom-start", options: [{ value: "bottom-start", label: "altta" }, { value: "top-start", label: "üstte" }, { value: "bottom-end", label: "altta, sağda" }],
      visibleWhen: (v) => !v.inline, toCode: { "bottom-start": null } },
    { key: "startAt", label: "Anından başlat (startAt)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "pick", label: "Zaman alanı (pick)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "copy", label: "Kopyala düğmesi (copy)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "native", label: "Sistem paylaşımı (native)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "qr", label: "QR yeri (qr)", default: false, toProp: (v) => (v ? (url: string) => url : undefined), toCode: { true: "{(url) => <Qr value={url} />}", false: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

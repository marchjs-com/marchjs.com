import { definePlayground } from "../../spec.ts";

interface Values { variant: string; weights: boolean; collapse: boolean; celebrate: boolean; hideDone: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // steps is required: the IDE's bare component gets three sample steps
    { key: "variant", label: "Ölçer (variant)", default: "ring", options: [{ value: "ring", label: "halka" }, { value: "bar", label: "çubuk" }], toCode: { ring: null },
      toProps: (v) => ({ variant: v, steps: [{ id: "photo", label: "Fotoğraf ekle", weight: 2, done: true }, { id: "bio", label: "Tanıtım yaz" }, { id: "phone", label: "Telefonu doğrula", weight: 3 }], onAction: () => new Promise((r) => setTimeout(r, 600)) }) },
    { key: "weights", label: "Ağırlıklar: +%30 (weights)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "collapse", label: "%100'de katla (collapse)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "celebrate", label: "Kutlama (celebrate)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "hideDone", label: "Tamamlananları gizle (hideDone)", default: false },
    { key: "motion", label: "Katlanma (motion)", default: "slide", options: [{ value: "slide", label: "kay" }, { value: "fade", label: "sol" }, { value: "none", label: "hareketsiz" }], toCode: { slide: null } },
  ],
  code: { props: { steps: "{steps}", onAction: "{(s) => openEditor(s.id)}", onComplete: "{() => toast(\"Hazırsın\")}" } },
});

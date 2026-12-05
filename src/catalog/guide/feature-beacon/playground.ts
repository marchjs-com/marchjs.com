import { definePlayground } from "../../spec.ts";

interface Values { corner: string; placement: string; media: boolean; learnMore: boolean; target: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // id is required: the IDE's bare component gets an id, a title and something to sit on (never remembered there)
    { key: "corner", label: "Noktanın köşesi (corner)", default: "top-end", options: [{ value: "top-end", label: "üst-son" }, { value: "top-start", label: "üst-baş" }, { value: "bottom-end", label: "alt-son" }, { value: "bottom-start", label: "alt-baş" }, { value: "center", label: "orta" }],
      toCode: { "top-end": null }, toProps: (v) => ({ corner: v, id: "playground", title: "Yeni özellik", remember: false, children: "Klasörler" }) },
    { key: "placement", label: "İpucunun yönü (placement)", default: "bottom-start", options: [{ value: "bottom-start", label: "alt-baş" }, { value: "bottom", label: "alt" }, { value: "top-start", label: "üst-baş" }, { value: "top", label: "üst" }], toCode: { "bottom-start": null } },
    { key: "media", label: "Görsel (media)", default: true, toCode: { true: "{<Picture src={folders} />}", false: null }, toProp: () => undefined },
    { key: "learnMore", label: "Daha fazla bilgi (onLearnMore)", default: true, prop: "onLearnMore", toCode: { true: "{openHelp}", false: null } },
    { key: "target", label: "Başka öğeye as (target)", default: true, prop: false },
    { key: "motion", label: "Nabız (motion)", default: "pulse", options: [{ value: "pulse", label: "atan" }, { value: "none", label: "durgun" }], toCode: { pulse: null } },
  ],
  code: { props: { id: '"shared-folders"', title: '"Paylaşılan klasörler"', text: '"Bir klasörü birlikte düzenleyin."' }, children: '<Button icon="lucide:folder">Klasörler</Button>' },
});

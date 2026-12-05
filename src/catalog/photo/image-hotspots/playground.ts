import { definePlayground } from "../../spec.ts";

interface Values { variant: string; showAll: boolean; color: string; motion: boolean }

export default definePlayground<Values>({
  options: [
    // spots is required: the IDE's bare component gets two spots on the site's photo
    { key: "variant", label: "İğne (variant)", default: "dot", options: [{ value: "dot", label: "atan nokta" }, { value: "tag", label: "etiket" }], toCode: { dot: null },
      toProps: (v) => ({ variant: v, src: "media/dusk.jpg", alt: "", spots: [{ id: "a", x: 0.3, y: 0.3, title: "Gökyüzü", price: "₺640" }, { id: "b", x: 0.7, y: 0.7, title: "Tepe" }] }) },
    { key: "showAll", label: "Etiketleri göster düğmesi (showAll)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.variant === "dot" },
    { key: "color", label: "Renk (color)", default: "brand-orange", options: [{ value: "primary", label: "vurgu" }, { value: "brand-orange", label: "turuncu" }, { value: "brand-blue", label: "mavi" }], toCode: { primary: null } },
    { key: "motion", label: "Nabız (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { src: "\"/room.jpg\"", spots: "{spots}" } },
});

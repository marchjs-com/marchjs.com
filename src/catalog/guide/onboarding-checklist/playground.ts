import { definePlayground } from "../../spec.ts";

interface Values { floating: boolean; ring: boolean; skippable: boolean; celebrate: boolean; finalMessage: boolean; fail: boolean; motion: string }

const STEPS = [
  { id: "logo", title: "Mağazana logo ekle", action: "Logo yükle" },
  { id: "product", title: "İlk ürününü ekle", action: "Ürün ekle" },
  { id: "invite", title: "Ekip arkadaşını davet et", action: "Davet et", skippable: true },
];

export default definePlayground<Values>({
  options: [
    // steps is required: the IDE's bare component gets three sample steps
    { key: "floating", label: "Köşede yüzsün (floating)", default: false, toProps: (v) => ({ floating: v, steps: STEPS }) },
    { key: "ring", label: "İlerleme halkası (ring)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "skippable", label: "Atlanabilir adım (steps[].skippable)", default: true, prop: false },
    { key: "celebrate", label: "%100'de kutlama (celebrate)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "finalMessage", label: "Bitiş mesajı (finalMessage)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "fail", label: "Bir eylem hata versin (onAction reddeder)", default: false, prop: false },
    { key: "motion", label: "Hareket (motion)", default: "pop", options: [{ value: "pop", label: "canlı" }, { value: "none", label: "hareketsiz" }], toCode: { pop: null } },
  ],
  code: { props: { steps: "{steps}", "bind:done": "{$done}", onAction: "{(step) => run(step)}" } },
});

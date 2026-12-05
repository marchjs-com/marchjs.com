import { definePlayground } from "../../spec.ts";
import { SMALL, BIG } from "./data.ts";

interface Values { team: string; direction: string; depth: number; counts: boolean; toolbar: boolean; move: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // data is required: the IDE's bare component gets the same sample company
    { key: "team", label: "Kadro (data)", default: "big", options: [{ value: "small", label: "küçük" }, { value: "big", label: "büyük" }],
      prop: "data", toCode: () => "{company}", toProps: (v) => ({ data: v === "small" ? SMALL : BIG }) },
    { key: "direction", label: "Yön (direction)", default: "down", options: [{ value: "down", label: "yukarıdan aşağı" }, { value: "right", label: "soldan sağa" }], toCode: { down: null } },
    { key: "depth", label: "Başta açık düzey (depth, 0 = hepsi)", default: 2, min: 0, max: 3, step: 1, toCode: (v) => (v ? `{${v}}` : null), toProp: (v) => ((v as number) > 0 ? v : undefined) },
    { key: "counts", label: "Sayı rozetleri (counts)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "toolbar", label: "Arama ve hepsini aç (toolbar)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "move", label: "Yönetici değiştirme (onMove)", default: true, prop: "onMove", toCode: { true: "{(id, to) => move(id, to)}", false: null }, toProps: (v) => (v ? { onMove: () => undefined } : {}) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:selected": "{$who}" } },
});

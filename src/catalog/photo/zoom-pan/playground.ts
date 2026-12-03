import { definePlayground } from "../../spec.ts";

interface Values { fit: string; controls: string; wheel: string; drag: boolean; pixelGrid: boolean; max: number; motion: boolean; view: string }

const CONTROLS: Record<string, unknown> = { all: undefined, compact: ["out", "percent", "in"], fit: ["fit"], none: false };

export default definePlayground<Values>({
  options: [
    { key: "fit", label: "Sığdırma (fit)", default: "contain", options: [{ value: "contain", label: "tamamı görünür" }, { value: "cover", label: "doldurur" }], toCode: { contain: null } },
    { key: "controls", label: "Çubuk (controls)", default: "all",
      options: [{ value: "all", label: "hepsi" }, { value: "compact", label: "− % +" }, { value: "fit", label: "yalnız sığdır" }, { value: "none", label: "yok" }],
      toProp: (v) => CONTROLS[v as string], toCode: { all: null, compact: '{["out", "percent", "in"]}', fit: '{["fit"]}', none: "{false}" } },
    { key: "wheel", label: "Tekerlek (wheel)", default: "zoom", options: [{ value: "zoom", label: "yakınlaştırır" }, { value: "scroll", label: "kaydırır" }], toCode: { zoom: null } },
    { key: "drag", label: "Sürükleyince kaydır (drag)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "max", label: "En büyük (max)", default: 32, options: [{ value: 4, label: "4×" }, { value: 8, label: "8×" }, { value: 32, label: "32×" }], toCode: (v) => (v === 32 ? null : `{${v}}`) },
    { key: "pixelGrid", label: "Piksel ızgarası, 8× ve üstü (pixelGrid)", default: true, visibleWhen: (v) => v.max >= 8, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "view", label: "Görünümün adı (labels.view)", default: "Gün batımı fotoğrafı", kind: "text", prop: "labels",
      toProp: (v) => ({ view: v }), toCode: (v) => `{{ view: ${JSON.stringify(v)} }}` },
  ],
  code: { props: { "bind:zoom": "{$zoom}" }, children: "{photo}" },
});

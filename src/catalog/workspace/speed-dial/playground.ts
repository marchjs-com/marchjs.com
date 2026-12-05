import { definePlayground } from "../../spec.ts";

interface Values { direction: string; showLabels: string; scrim: boolean; hover: boolean; closeOnSelect: boolean; size: string; motion: boolean }

const SAMPLE = [{ id: "a", label: "Not", icon: "✎" }, { id: "b", label: "Fotoğraf", icon: "▣" }, { id: "c", label: "Ses", icon: "●" }];

export default definePlayground<Values>({
  options: [
    { key: "direction", label: "Yön (direction)", default: "up", options: [{ value: "up", label: "yukarı" }, { value: "start", label: "başa" }, { value: "down", label: "aşağı" }, { value: "radial", label: "yay" }],
      toCode: { up: null },
      // actions is required: the IDE's bare component gets three sample actions
      toProps: (v) => ({ direction: v, actions: SAMPLE }) },
    { key: "showLabels", label: "Etiketler (showLabels)", default: "on", options: [{ value: "on", label: "açık" }, { value: "hover", label: "üstüne gelince" }, { value: "off", label: "kapalı" }],
      toCode: { on: null, hover: "\"hover\"", off: "{false}" }, toProp: (v) => (v === "hover" ? "hover" : v === "on") },
    { key: "scrim", label: "Arka planı karart (scrim)", default: false },
    { key: "hover", label: "Üstüne gelince aç (hover)", default: false },
    { key: "closeOnSelect", label: "Seçince kapan (closeOnSelect)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "size", label: "Boyut (size)", default: "lg", options: ["md", "lg"], toCode: { lg: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { actions: "{actions}" } },
});

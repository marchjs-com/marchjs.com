import { definePlayground } from "../../spec.ts";

interface Values { url: string; variant: string; image: boolean; delay: number; remove: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // url is required: the IDE's bare component gets it too
    { key: "url", label: "Bağlantı (url)", default: "https://gezgin.example/kapadokya-balon", kind: "text" },
    { key: "variant", label: "Görünüm (variant)", default: "card", options: [{ value: "card", label: "kart" }, { value: "row", label: "satır" }, { value: "compact", label: "tek satır" }], toCode: { card: null } },
    { key: "image", label: "Görsel (image)", default: true, visibleWhen: (v) => v.variant !== "compact", toCode: { true: null, false: "{false}" } },
    { key: "delay", label: "Kanca gecikmesi (unfurl)", default: 1200, min: 200, max: 4000, step: 200, unit: " ms", prop: false },
    { key: "remove", label: "Kaldır düğmesi (onRemove)", default: true, prop: false },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

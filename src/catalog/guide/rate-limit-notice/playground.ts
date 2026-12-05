import { definePlayground } from "../../spec.ts";

interface Values { look: string; indicator: string; tone: string; seconds: number; guard: boolean; title: string; motion: string }

export default definePlayground<Values>({
  options: [
    // retryAfter is what starts a wait: the IDE's bare component counts down from it
    { key: "seconds", label: "Bekleme (retryAfter)", default: 15, min: 5, max: 120, step: 5, unit: "sn", prop: "retryAfter", toCode: (v) => `{${v}}` },
    { key: "look", label: "Görünüm (look)", default: "inline", options: [{ value: "inline", label: "satır" }, { value: "banner", label: "şerit" }], toCode: { inline: null } },
    { key: "indicator", label: "Azalan gösterge (indicator)", default: "auto", options: [{ value: "auto", label: "kendiliğinden" }, { value: "ring", label: "halka" }, { value: "bar", label: "çubuk" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "auto" ? undefined : v === "none" ? false : v), toCode: { auto: null, none: "{false}" } },
    { key: "tone", label: "Ton (tone)", default: "warn", options: [{ value: "warn", label: "uyarı" }, { value: "danger", label: "tehlike" }, { value: "info", label: "bilgi" }, { value: "neutral", label: "nötr" }], toCode: { warn: null } },
    { key: "guard", label: "Düğmeyi beklet (guard)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "title", label: "Şerit başlığı (labels.title)", default: "", kind: "text", prop: "labels", visibleWhen: (v) => v.look === "banner",
      toProp: (v) => (v ? { title: String(v) } : undefined), toCode: (v) => (v ? `{{ title: ${JSON.stringify(String(v))} }}` : null) },
    { key: "motion", label: "Hareket (motion)", default: "rise", options: [{ value: "rise", label: "yükselerek" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { rise: null, off: "{false}" } },
  ],
  code: { props: { onReady: "{() => $retry = null}" } },
});

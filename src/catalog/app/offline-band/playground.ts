import { definePlayground } from "../../spec.ts";

interface Values { position: string; tone: string; queued: boolean; retry: boolean; backFor: number; offline: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "position", label: "Konum (position)", default: "inline", options: [{ value: "inline", label: "yerinde" }, { value: "top", label: "sayfanın üstü" }, { value: "bottom", label: "sayfanın altı" }], toCode: { top: null } },
    { key: "tone", label: "Ton (tone)", default: "ink", options: [{ value: "ink", label: "koyu" }, { value: "warn", label: "uyarı" }, { value: "danger", label: "tehlike" }, { value: "neutral", label: "nötr" }], toCode: { ink: null } },
    { key: "queued", label: "Bekleyen değişiklikler (queued)", default: true, toProp: (v) => (v ? 2 : 0), toCode: { true: "{$pending}", false: null } },
    { key: "retry", label: "Yeniden dene düğmesi (onRetry)", default: true, toProp: (v) => (v ? () => undefined : undefined), toCode: { true: "{() => sync()}", false: null } },
    { key: "backFor", label: "\"Yeniden çevrimiçi\" süresi (backFor)", default: 2400, min: 0, max: 6000, step: 200, unit: "ms", toCode: (v) => (v === 2400 ? null : `{${v}}`) },
    { key: "offline", label: "Çevrimdışı metni (texts.offline)", default: "", kind: "text", prop: "texts",
      toProp: (v) => (v ? { offline: String(v) } : undefined), toCode: (v) => (v ? `{{ offline: ${JSON.stringify(String(v))} }}` : null) },
    { key: "motion", label: "Animasyon (motion)", default: "slide", options: [{ value: "slide", label: "kayarak" }, { value: "fade", label: "solarak" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { slide: null, off: "{false}" } },
  ],
});

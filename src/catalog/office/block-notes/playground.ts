import { definePlayground } from "../../spec.ts";

interface Values { together: boolean; handles: boolean; slash: boolean; shortcuts: boolean; toolbar: string; readonly: boolean; placeholder: string; output: boolean; motion: string }

// MarchIDE: each option is a prop of the raw component (prop / toCode); "together" and "output" are the card's own
export default definePlayground<Values>({
  options: [
    { key: "together", label: "Birlikte (collab)", default: false, prop: false },
    { key: "handles", label: "Tutamaklar (handles)", default: true, toCode: { false: "{false}" } },
    { key: "slash", label: "\"/\" komutları (slash)", default: true, toCode: { false: "{false}" } },
    { key: "shortcuts", label: "Markdown kısayolları (shortcuts)", default: true, toCode: { false: "{false}" } },
    { key: "toolbar", label: "Biçim çubuğu (toolbar)", default: "full", kind: "segmented",
      options: [{ value: "full", label: "tam" }, { value: "basic", label: "kalın, italik" }, { value: "none", label: "yok" }],
      toCode: { full: null, basic: '{["bold","italic"]}', none: "{false}" },
      toProp: (v) => (v === "none" ? false : v === "basic" ? ["bold", "italic"] : true) },
    { key: "placeholder", label: "Yer tutucu (placeholder)", default: "Komutlar için '/' yazın", kind: "text" },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    { key: "output", label: "Markdown çıktısı", default: true, prop: false, visibleWhen: (v) => !v.together },
    { key: "motion", label: "Animasyon (motion)", default: "on", kind: "segmented",
      options: [{ value: "on", label: "açık" }, { value: "soft", label: "yumuşak" }, { value: "off", label: "kapalı" }],
      toCode: { on: null, soft: '{{ duration: 520, easing: "out", stagger: 50 }}', off: "{false}" },
      toProp: (v) => (v === "off" ? false : v === "soft" ? { duration: 520, easing: "out", stagger: 50 } : true) },
  ],
});

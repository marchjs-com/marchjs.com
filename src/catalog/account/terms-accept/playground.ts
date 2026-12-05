import { definePlayground } from "../../spec.ts";

interface Values { mode: string; requireScroll: boolean; height: number; decline: boolean; tools: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "mode", label: "Kabul biçimi (mode)", default: "button", options: [{ value: "button", label: "düğme" }, { value: "checkbox", label: "onay kutusu" }], toCode: { button: null } },
    { key: "requireScroll", label: "Sonuna kadar okumak gerekli (requireScroll)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "height", label: "Kutu yüksekliği (height)", default: 16, min: 8, max: 28, step: 1, unit: "rem", toCode: (v) => (v === 18 ? null : `"${v}rem"`) },
    { key: "decline", label: "Reddet düğmesi (onDecline)", default: false, visibleWhen: (v) => v.mode === "button", toCode: { true: "{() => navigate(\"/\")}", false: null } },
    { key: "tools", label: "Yazdır ve indir (onPrint, onDownload)", default: true, prop: "onDownload", toCode: { true: "{() => api.termsPdf()}", false: null } },
    { key: "motion", label: "Geliş (motion)", default: "rise", options: [{ value: "rise", label: "yükselerek" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], toCode: { rise: null } },
  ],
  code: { props: { title: "\"Kullanım Koşulları\"", version: "\"3.2\"", updated: "\"2026-12-01\"", sections: "{sections}", onAccept: "{(version) => api.acceptTerms(version)}" } },
});

import { definePlayground } from "../../spec.ts";

interface Values { inline: boolean; groups: boolean; none: boolean; size: string; query: string; synonyms: boolean; recent: number }

export default definePlayground<Values>({
  stage: "center",
  options: [
    { key: "inline", label: "Satır içi (düğmesiz)", default: true },
    // groups takes a list or false: on → left out (the default chips), off → {false}
    { key: "groups", label: "Süzgeç çipleri", default: true, visibleWhen: (v) => v.inline, toCode: { true: null, false: "{false}" } },
    { key: "none", label: "\"Simge yok\" seçeneği", default: true, visibleWhen: (v) => v.inline, toCode: { true: null, false: "{false}" } },
    { key: "size", label: "Düğme boyutu", default: "sm", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }], visibleWhen: (v) => !v.inline },
    { key: "query", label: "Başlangıç araması (query)", default: "çöp", kind: "text", visibleWhen: (v) => v.inline, toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "synonyms", label: "Eş anlamlılar: çöp, ev, ayarlar… (synonyms)", default: true, visibleWhen: (v) => v.inline, toCode: { true: null, false: "{false}" } },
    { key: "recent", label: "Son seçilenler (recent)", default: 8, options: [{ value: 8, label: "8" }, { value: 4, label: "4" }, { value: 0, label: "yok" }], visibleWhen: (v) => v.inline && !v.query, toCode: (v) => (v === 8 ? null : `{${v}}`) },
  ],
});

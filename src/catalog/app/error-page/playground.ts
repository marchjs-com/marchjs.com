import { definePlayground } from "../../spec.ts";

interface Values { kind: string; size: string; search: boolean; eta: number; details: boolean; contact: boolean; code: boolean; title: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "kind", label: "Durum (kind)", default: "404", options: [{ value: "404", label: "404" }, { value: "500", label: "500" }, { value: "maintenance", label: "bakım" }, { value: "offline", label: "çevrimdışı" }, { value: "forbidden", label: "erişim yok" }], toCode: { 404: null } },
    { key: "size", label: "Boyut (size)", default: "section", options: [{ value: "section", label: "bölüm" }, { value: "page", label: "tam sayfa" }], toCode: { page: null } },
    { key: "search", label: "Arama kutusu (onSearch)", default: true, visibleWhen: (v) => v.kind === "404",
      toProp: (v) => (v ? () => undefined : undefined), toCode: { true: "{(q) => search(q)}", false: null } },
    { key: "eta", label: "Bakımın bitmesine (eta)", default: 12, min: 1, max: 180, step: 1, unit: "dk", visibleWhen: (v) => v.kind === "maintenance",
      toProp: (v) => Date.now() + Number(v) * 60e3, toCode: (v) => `{Date.now() + ${v} * 60e3}` },
    { key: "details", label: "Hata ayrıntıları ve istek kimliği (details, requestId)", default: true, visibleWhen: (v) => v.kind === "500",
      toProps: (v) => (v ? { details: "TypeError: …", requestId: "req_7f3a9c" } : {}), toCode: (v) => (v ? { details: "{error}", requestId: "\"req_7f3a9c\"" } : null) },
    { key: "contact", label: "Bize ulaş bağlantısı (contactHref)", default: true, toProp: (v) => (v ? "mailto:destek@ornek.com" : undefined), toCode: { true: "\"mailto:destek@ornek.com\"", false: null } },
    { key: "code", label: "Büyük kod (code)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
    { key: "title", label: "Başlık (title)", default: "", kind: "text", toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(String(v)) : null) },
    { key: "motion", label: "Animasyon (motion)", default: "subtle", options: [{ value: "subtle", label: "hafif" }, { value: "off", label: "kapalı" }], toProp: (v) => (v === "off" ? false : v), toCode: { subtle: null, off: "{false}" } },
  ],
});

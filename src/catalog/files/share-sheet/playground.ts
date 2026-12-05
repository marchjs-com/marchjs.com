import { definePlayground } from "../../spec.ts";

interface Values { native: string; qr: boolean; email: boolean; sms: boolean; own: boolean }

export default definePlayground<Values>({
  options: [
    // data is required: the IDE's bare component shares this page
    { key: "native", label: "Sistem paylaşımı (native)", default: "off", options: [{ value: "first", label: "önce sistem" }, { value: "button", label: "düğme olarak" }, { value: "off", label: "yalnız bizimki" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { first: null, off: "{false}" },
      toProps: (v) => ({ native: v === "off" ? false : v, open: true, data: { title: "March", url: "https://marchjs.com" } }) },
    { key: "qr", label: "QR kod (qr)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "email", label: "E-posta (builtIn)", default: true, prop: "builtIn", toCode: (_v, all) => (all.email && all.sms ? null : `{${JSON.stringify([all.email ? "email" : null, all.sms ? "sms" : null].filter(Boolean))}}`) },
    { key: "sms", label: "Mesaj (builtIn)", default: true, prop: false },
    { key: "own", label: "Kendi hedefim (targets)", default: true, toCode: { true: "{[{ id: \"board\", label: \"Panoya ekle\", onSelect }]}", false: null }, toProp: () => undefined },
  ],
  code: { props: { "bind:open": "{$open}", data: "{{ title, url }}" } },
});

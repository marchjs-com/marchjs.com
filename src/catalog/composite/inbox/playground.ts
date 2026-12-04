import { definePlayground } from "../../spec.ts";

interface Values { layout: string; labelsAs: string; selectable: boolean; star: boolean; chips: boolean; search: boolean; motion: boolean }

// MarchIDE: the raw Inbox gets a few threads
const threads = [
  { id: "t1", from: "Elif", subject: "Fatura", snippet: "İki ödeme görüyorum", time: "2026-12-04T09:00:00", unread: true, messages: [{ id: "m1", text: "İki ödeme görüyorum", time: "2026-12-04T09:00:00", senderName: "Elif" }] },
  { id: "t2", from: "Burak", subject: "Uygulama", snippet: "Beyaz ekran", time: "2026-12-04T08:00:00", messages: [{ id: "m2", text: "Beyaz ekran", time: "2026-12-04T08:00:00", senderName: "Burak" }] },
];

export default definePlayground<Values>({
  code: { props: { threads: "{$threads}", labels: "{labels}", onArchive: "{archive}" } },
  options: [
    { key: "layout", label: "Yerleşim (layout)", default: "auto", options: [{ value: "auto", label: "genişliğe göre" }, { value: "split", label: "yan yana" }, { value: "stack", label: "üst üste" }], toProps: (x) => ({ layout: x, threads }) },
    { key: "labelsAs", label: "Etiketler (labelsAs)", default: "auto", options: [{ value: "auto", label: "otomatik" }, { value: "sidebar", label: "kenar çubuğu" }, { value: "chips", label: "çipler" }, { value: "none", label: "yok" }], toCode: { auto: null, none: "{false}" }, toProp: (x) => (x === "none" ? false : x) },
    { key: "selectable", label: "Çoklu seçim (selectable)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "star", label: "Yıldız (star)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "chips", label: "Etiket çipleri (chips)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "search", label: "Arama kutusu (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { nav: string; search: boolean; resetButtons: boolean; changeMarks: boolean; undo: boolean; motion: string; bar: boolean }

// sections is required: the IDE's bare component gets two small sections
const SAMPLE = [
  { id: "look", title: "Görünüm", rows: [{ ["key"]: "theme", label: "Tema", kind: "choice", options: [{ value: "light", label: "Açık" }, { value: "dark", label: "Koyu" }], default: "light" }] },
  { id: "alerts", title: "Bildirimler", rows: [{ ["key"]: "push", label: "Anlık bildirimler", default: true }] },
];

export default definePlayground<Values>({
  options: [
    { key: "nav", label: "Bölüm gezintisi (nav)", default: "auto", options: [{ value: "auto", label: "otomatik" }, { value: "side", label: "yanda" }, { value: "tabs", label: "sekmeler" }, { value: "select", label: "seçim kutusu" }],
      toCode: { auto: null }, toProps: (v) => ({ nav: v, sections: SAMPLE }) },
    { key: "search", label: "Arama (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "resetButtons", label: "Varsayılana sıfırla düğmeleri (resetButtons)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "undo", label: "Sıfırlamada geri al (undo)", default: false, visibleWhen: (v) => v.resetButtons },
    { key: "changeMarks", label: "Değişti işaretleri (changeMarks)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Derin bağlantı parlaması (motion)", default: "flash", options: [{ value: "flash", label: "parlama" }, { value: "none", label: "hareketsiz" }], toCode: { flash: null } },
    { key: "bar", label: "Kaydedilmemiş değişiklik çubuğu (footer)", default: true, prop: "footer", toCode: { true: "{<UnsavedChangesBar … />}", false: null }, toProp: () => undefined },
  ],
  code: { props: { sections: "{sections}", "bind:value": "{$settings}" } },
});

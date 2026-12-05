import { definePlayground } from "../../spec.ts";

type V = { blur: string; trigger: string; buttons: boolean; selectOnEdit: boolean; editIcon: boolean; fail: boolean; motion: string; disabled: boolean }

export default definePlayground<V>({
  options: [
    // the bare component in MarchIDE needs a value to show: it gets a title and its label
    { key: "blur", label: "Alandan çıkınca (blur)", default: "save", options: [{ value: "save", label: "kaydet" }, { value: "cancel", label: "vazgeç" }, { value: "none", label: "açık kalsın" }],
      toCode: { save: null }, toProps: (v) => ({ blur: v, value: "Kapadokya festival sitesi", label: "Proje adı" }) },
    { key: "trigger", label: "Başlatan (trigger)", default: "click", options: [{ value: "click", label: "tıklama" }, { value: "dblclick", label: "çift tıklama" }], toCode: { click: null } },
    { key: "buttons", label: "Kaydet / vazgeç düğmeleri (buttons)", default: false, toCode: { true: "", false: null } },
    { key: "selectOnEdit", label: "Metni seçerek aç (selectOnEdit)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "editIcon", label: "Kalem ipucu (editIcon)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "fail", label: "Sunucu hatası (onSave reddeder)", default: false, prop: false },
    { key: "motion", label: "Geçiş (motion)", default: "fade", options: [{ value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], toCode: { fade: null, none: "{false}" },
      toProp: (v) => (v === "none" ? false : "fade") },
    { key: "disabled", label: "Kapalı (disabled)", default: false, toCode: { true: "", false: null } },
  ],
  code: { props: { "bind:value": "{$title}", label: '"Proje adı"', onSave: "{(v) => api.rename(v)}" } },
});

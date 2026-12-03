import { definePlayground } from "../../spec.ts";

export interface CurveEditorValues { photo: string; channels: string; histogram: boolean; grid: string; ghosts: boolean; readout: boolean; reset: boolean; readonly: boolean; disabled: boolean; motion: boolean }

export default definePlayground<CurveEditorValues>({
  options: [
    { key: "photo", label: "Fotoğraf (vitrin)", default: "landscape", prop: false,
      options: [{ value: "landscape", label: "gün batımı" }, { value: "portrait", label: "portre" }, { value: "city", label: "şehir" }, { value: "food", label: "kahvaltı" }] },
    { key: "channels", label: "Kanal seçici (channels)", default: "all",
      options: [{ value: "all", label: "hepsi" }, { value: "rgb", label: "yalnız RGB" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "all" ? undefined : v === "none" ? false : ["rgb"]), toCode: { all: null, rgb: '{["rgb"]}', none: "{false}" } },
    { key: "histogram", label: "Arkada histogram (histogram)", default: true, toProp: () => undefined, toCode: { true: "{histogram(photo)}", false: null } },
    { key: "grid", label: "Izgara (grid)", default: "4",
      options: [{ value: "4", label: "çeyrek" }, { value: "8", label: "sekizde bir" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "off" ? false : Number(v)), toCode: { "4": null, "8": "{8}", off: "{false}" } },
    { key: "ghosts", label: "Diğer kanalların izi (ghosts)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "readout", label: "Giriş / çıkış satırı (readout)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "reset", label: "Sıfırla düğmesi (reset)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    { key: "disabled", label: "Devre dışı (disabled)", default: false },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:value": "{$curves}" } },
});

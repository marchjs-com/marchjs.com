import { definePlayground } from "../../spec.ts";
import type { CameraValues } from "./demo.tsx";

// every option rebuilds the camera on the drawn stand-in (no device asked); the raw component in MarchIDE gets source="demo"
export default definePlayground<CameraValues>({
  options: [
    { key: "modes", label: "Kipler (modes)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "photo", label: "fotoğraf kipleri" }, { value: "scan", label: "tarama" }],
      toCode: { all: null, photo: '{["photo", "portrait", "burst", "timer"]}', scan: '{["qr", "document"]}' },
      toProps: (v) => ({ source: "demo", modes: v === "photo" ? ["photo", "portrait", "burst", "timer"] : v === "scan" ? ["qr", "document"] : undefined }) },
    { key: "mode", label: "Başlangıç kipi (mode)", default: "photo", options: [{ value: "photo", label: "fotoğraf" }, { value: "video", label: "video" }, { value: "portrait", label: "portre" }, { value: "burst", label: "seri" }, { value: "timer", label: "zamanlayıcı" }, { value: "qr", label: "QR" }, { value: "document", label: "belge" }],
      kind: "chips", toCode: { photo: null } },
    { key: "aspect", label: "Biçim (aspect)", default: "full", options: [{ value: "full", label: "tam" }, { value: "3:4", label: "3:4" }, { value: "1:1", label: "1:1" }, { value: "16:9", label: "16:9" }, { value: "9:16", label: "9:16" }], toCode: { full: null } },
    { key: "grid", label: "Izgara (grid)", default: "button", options: [{ value: "button", label: "düğme" }, { value: "thirds", label: "üçler" }, { value: "golden", label: "altın oran" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "off" ? false : v === "button" ? true : v), toCode: { button: null, off: "{false}" } },
    { key: "level", label: "Su terazisi (level)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.controls },
    { key: "flash", label: "Flaş (flash)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.controls },
    { key: "filtersBar", label: "Görünümler (filtersBar)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.controls },
    { key: "zoom", label: "Yakınlaştırma (zoom)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.controls },
    { key: "flip", label: "Kamerayı çevir (flip)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.controls },
    { key: "modeDial", label: "Kip kadranı (modeDial)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.controls },
    { key: "controls", label: "Denetimler (controls)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "timer", label: "Zamanlayıcı (timer)", default: 3, options: [{ value: 3, label: "3 sn" }, { value: 10, label: "10 sn" }], toCode: (v) => (v === 3 ? null : `{${v}}`) },
    { key: "maxZoom", label: "En çok yakınlaştırma (maxZoom)", default: 5, min: 2, max: 10, step: 1, unit: "×", toCode: (v) => (v === 5 ? null : `{${v}}`), visibleWhen: (v) => v.zoom && v.controls },
    { key: "mirror", label: "Ön kamerayı aynala (mirror)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

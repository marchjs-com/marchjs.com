import { definePlayground } from "../../spec.ts";
import type { SamplerPad } from "march/components/studio/sampler";
import type { SamplerValues } from "./demo.tsx";

/** Eight pads of the kit with own names, gains and modes (the "pads" option's small set). */
export const PADS_SMALL: readonly SamplerPad[] = [
  { id: "kick", sound: "kick", label: "Davul", color: "brand-orange" },
  { id: "snare", sound: "snare", label: "Trampet", color: "brand-orange" },
  { id: "clap", sound: "clap", label: "Alkış", gain: 0.8, color: "brand-orange" },
  { id: "hat", sound: "hat", label: "Zil", choke: 1, color: "brand-blue" },
  { id: "open", sound: "openHat", label: "Açık zil", choke: 1, color: "brand-blue" },
  { id: "crash", sound: "crash", label: "Ziller", gain: 0.7, color: "brand-blue" },
  { id: "stab", sound: "stab", label: "Akor", mode: "gate", color: "brand-purple" },
  { id: "bass", sound: "bass", label: "Bas", mode: "loop", pitch: -5, color: "brand-purple" },
];
/** The parts per choice of the "parts" option (true: all, false: only the pads). */
export const SAMPLER_PARTS: Record<string, unknown> = { all: true, pads: false, editor: ["editor"] };

// every option writes a prop of Sampler; engine, buffers, kit, labels, hitMotion and onPadsChange are shown in
// MarchIDE's SamplerLab
export default definePlayground<SamplerValues>({
  options: [
    { key: "pads", label: "Pedler (pads)", default: "kit", kind: "segmented", options: [{ value: "kit", label: "16 set sesi" }, { value: "small", label: "8 adlı ped" }],
      toCode: { kit: null, small: "{myPads}" }, toProp: (x) => (x === "small" ? PADS_SMALL : undefined) },
    { key: "mode", label: "Görünüm (mode)", default: "pads", kind: "segmented", options: [{ value: "pads", label: "pedler" }, { value: "keys", label: "klavye" }],
      toCode: { pads: null, keys: '"keys"' }, toProp: (x) => (x === "keys" ? "keys" : undefined) },
    { key: "parts", label: "Parçalar (parts)", default: "all", kind: "segmented", options: [{ value: "all", label: "hepsi" }, { value: "editor", label: "düzenleyici" }, { value: "pads", label: "yalnız pedler" }],
      toCode: { all: null, editor: '{["editor"]}', pads: "{false}" }, toProp: (x) => SAMPLER_PARTS[String(x)] },
    { key: "computerKeys", label: "Bilgisayar tuşları (computerKeys)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "keyHints", label: "Pedde tuş harfi (keyHints)", default: true, visibleWhen: (v) => v.computerKeys, toCode: { true: null, false: "{false}" } },
    { key: "global", label: "Tuşlar sayfanın her yerinde (global)", default: false, visibleWhen: (v) => v.computerKeys },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "tema" }, { value: "brand-pink", label: "pembe" }, { value: "brand-blue", label: "mavi" }, { value: "brand-gold", label: "altın" }],
      toProp: (x) => (x || undefined), toCode: (x) => (x ? JSON.stringify(x) : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    { key: "disabled", label: "Kapalı (disabled)", default: false },
  ],
});

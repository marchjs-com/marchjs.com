import { definePlayground } from "../../spec.ts";
import type { SoundPadValues } from "./demo.tsx";

const SETS: Record<string, string[] | undefined> = {
  all: undefined, ui: ["click", "tick", "toggle", "pop"], alerts: ["success", "notify", "error"], motion: ["whoosh", "swipe", "pop"],
};

// every option writes a prop of SoundPad; value / params (bind:), onChange, onPlay, onExport, context and labels are
// shown in MarchIDE's SoundPadLab
export default definePlayground<SoundPadValues>({
  options: [
    { key: "sounds", label: "Pedler (sounds)", default: "all", kind: "chips",
      options: [{ value: "all", label: "dokuzu da" }, { value: "ui", label: "arayüz" }, { value: "alerts", label: "uyarılar" }, { value: "motion", label: "hareket" }],
      toCode: { all: null, ui: '{["click", "tick", "toggle", "pop"]}', alerts: '{["success", "notify", "error"]}', motion: '{["whoosh", "swipe", "pop"]}' },
      toProp: (x) => SETS[String(x)] },
    { key: "preview", label: "Dalga biçimi önizlemesi (preview)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "download", label: "WAV indirme düğmesi (download)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "sampleRate", label: "WAV örnekleme hızı (sampleRate)", default: 44100, kind: "segmented", visibleWhen: (v) => v.download,
      options: [{ value: 44100, label: "44,1 kHz" }, { value: 22050, label: "22,05 kHz" }, { value: 8000, label: "8 kHz" }], toCode: { "44100": null, "22050": "{22050}", "8000": "{8000}" } },
    { key: "uiToggle", label: "Arayüz sesleri anahtarı (uiToggle)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { "bind:value": "{$sound}", "bind:params": "{$params}" } },
});

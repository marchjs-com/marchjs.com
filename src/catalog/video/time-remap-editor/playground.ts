import { definePlayground } from "../../spec.ts";
import type { TimeRemapEditorValues } from "./demo.tsx";

const off = (key: keyof TimeRemapEditorValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of TimeRemapEditor; MarchIDE's bare component edits its own 4-second clip
export default definePlayground<TimeRemapEditorValues>({
  options: [
    { key: "mode", label: "İlk grafik (mode)", default: "speed", kind: "segmented", options: [{ value: "speed", label: "hız" }, { value: "value", label: "kaynak zamanı" }],
      toCode: { speed: null } },
    off("graph", "Grafik (graph)"),
    { ...off("modeToggle", "Grafik seçici (modeToggle)"), visibleWhen: (v) => v.graph },
    off("speedField", "Hız alanı (speedField)"),
    off("reverse", "Ters oynat (reverse)"),
    off("curve", "Eğri seçici (curve)"),
    off("frames", "Kare harmanlama (frames)"),
    off("freeze", "Kare dondurma (freeze)"),
    off("pitch", "Ses perdesini koru (pitch)"),
    { key: "presets", label: "Hazır ayarlar (presets)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
    off("duration", "Süre göstergesi (duration)"),
    { key: "readonly", label: "Salt okunur (readonly)", default: false },
    off("motion", "Hareket (motion)"),
  ],
});

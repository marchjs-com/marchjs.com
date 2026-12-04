import { definePlayground } from "../../spec.ts";
import type { ProVideoEditorValues } from "./demo.tsx";
import { editProject } from "../edit-data.ts";

const off = (key: keyof ProVideoEditorValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of ProVideoEditor; MarchIDE's bare component gets the documentary project. The VideoEditor
// props it shares (encoder, library, keymap, panels, viewerProps, timelineProps…), the *Props of each part, labels
// and the pro api (loadSource, insert, overwrite) are shown in MarchIDE's ProVideoEditorLab
export default definePlayground<ProVideoEditorValues>({
  options: [
    { key: "panel", label: "İlk yan panel (panel)", default: "bins", kind: "segmented",
      options: [{ value: "bins", label: "klasörler" }, { value: "source", label: "kaynak" }, { value: "speed", label: "hız" }, { value: "color", label: "renk" }, { value: "trim", label: "kırpma" }],
      toCode: { bins: null }, toProps: (v) => ({ project: editProject(), panel: v }) },
    off("bins", "Klasörler paneli (bins)"),
    off("source", "Kaynak monitörü (source)"),
    off("speed", "Hız paneli (speed)"),
    off("color", "Renk paneli (color)"),
    off("trim", "Kırpma paneli (trim)"),
    off("badges", "Klip rozetleri (badges)"),
    { key: "effects", label: "Efektler paneli (effects)", default: true, toCode: { true: "{{ list: vfxEffectList, render: vfxEffects() }}", false: "{false}" },
      toProp: (v) => (v ? undefined : false) },
    off("media", "Medya paneli (media)"),
    off("text", "Metin paneli (text)"),
    off("inspector", "Denetçi paneli (inspector)"),
    off("topBar", "Üst çubuk (topBar)"),
    off("motion", "Hareket (motion)"),
  ],
});

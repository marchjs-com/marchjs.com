import { definePlayground } from "../../spec.ts";
import { AUDIO, SUBS, type TrackPanelValues } from "./demo.tsx";

const section = (key: "audio" | "subtitles" | "style", label: string) => ({ key, label, default: true, prop: "sections", toCode: { true: null, false: `{{ ${key}: false }}` } });

// every option writes a prop of TrackPanel; the raw component in MarchIDE gets the demo tracks
export default definePlayground<TrackPanelValues>({
  options: [
    { ...section("audio", "Ses sütunu (sections.audio)"), toProps: (v: unknown) => ({ audio: AUDIO, subtitles: SUBS, sections: { audio: v } }) },
    section("subtitles", "Altyazı sütunu (sections.subtitles)"),
    section("style", "Altyazı görünümü (sections.style)"),
    { key: "preview", label: "Örnek satır (preview)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "inverse", label: "Koyu oynatıcı paneli (inverse)", default: false, toCode: { true: "", false: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
  ],
});

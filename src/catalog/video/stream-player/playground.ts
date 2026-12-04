import { definePlayground } from "../../spec.ts";
import { SEASONS } from "../data.ts";
import type { StreamPlayerValues } from "./demo.tsx";

const part = (key: keyof StreamPlayerValues & string, label: string) => ({ key, label, default: true, prop: "parts", toCode: { true: null, false: `{{ ${key}: false }}` } });

// every option writes a prop of StreamPlayer; the raw component in MarchIDE gets the demo seasons
export default definePlayground<StreamPlayerValues>({
  options: [
    { key: "resume", label: "Kaldığın yerden (resume)", default: true, toCode: { true: "{(it) => saved[it.id]}", false: null }, toProps: () => ({ seasons: SEASONS, title: "Kuzey Işığı" }) },
    { key: "upNextSeconds", label: "Sıradaki geri sayımı (upNextSeconds)", default: 10, min: 3, max: 20, step: 1, unit: "sn", toCode: (v) => (v === 10 ? null : `{${v}}`) },
    { key: "stillWatchingAfter", label: "Hâlâ izliyor musun? (stillWatchingAfter)", default: 3, min: 0, max: 5, step: 1, toCode: (v) => (v === 3 ? null : `{${v}}`) },
    { key: "autoplayNext", label: "Sıradakini oynat (autoplayNext)", default: true, toCode: { true: null, false: "{false}" } },
    part("skip", "Girişi atla (parts.skip)"),
    part("upNext", "Sıradaki kartı (parts.upNext)"),
    part("shrink", "Jenerikte küçülme (parts.shrink)"),
    part("episodes", "Bölümler paneli (parts.episodes)"),
    part("tracks", "Ses ve altyazı paneli (parts.tracks)"),
    part("rating", "Yaş sınırı (parts.rating)"),
    part("buffering", "Arabellek perdesi (parts.buffering)"),
    { key: "back", label: "Geri düğmesi (onBack)", default: true, prop: "onBack", toCode: { true: "{() => history.back()}", false: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

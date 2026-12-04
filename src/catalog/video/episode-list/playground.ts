import { definePlayground } from "../../spec.ts";
import { SEASONS } from "../data.ts";
import type { EpisodeListValues } from "./demo.tsx";

const off = (key: keyof EpisodeListValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of EpisodeList; the raw component in MarchIDE gets the demo seasons
export default definePlayground<EpisodeListValues>({
  options: [
    { key: "mode", label: "Kip (mode)", default: "episodes", kind: "segmented", options: [{ value: "episodes", label: "bölümler" }, { value: "lessons", label: "dersler" }],
      toCode: { episodes: null }, toProps: (v) => ({ seasons: SEASONS, current: "s1e2", mode: v }) },
    { key: "layout", label: "Düzen (layout)", default: "rows", kind: "segmented", options: [{ value: "rows", label: "satırlar" }, { value: "compact", label: "sıkı" }], toCode: { rows: null } },
    off("thumbnails", "Küçük görseller (thumbnails)"),
    off("synopsis", "Özetler (synopsis)"),
    off("duration", "Süreler (duration)"),
    off("picker", "Sezon seçici (picker)"),
    off("nowPlaying", "Çalıyor işareti (nowPlaying)"),
    { key: "inverse", label: "Koyu zemin (inverse)", default: false, toCode: { true: "", false: null } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
  ],
});

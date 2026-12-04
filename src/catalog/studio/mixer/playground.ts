import { definePlayground } from "../../spec.ts";
import { appUrl } from "march/base";
import { studio, emptyProject, addTrack, addClip, type Project } from "march/studio/core";
import type { MixerValues } from "./demo.tsx";

const TRACKS = [
  { id: "drums", name: "Davul", color: "cat-1", file: "beat.wav", start: 0, out: 12, volume: 0.9, sends: [{ bus: "verb", level: 0.1 }] },
  { id: "melody", name: "Melodi", color: "cat-3", file: "melody.wav", start: 0, out: 12, volume: 0.7, pan: -0.2, sends: [{ bus: "verb", level: 0.3 }, { bus: "echo", level: 0.2 }] },
  { id: "voice", name: "Vokal", color: "cat-5", file: "voice.wav", start: 2, out: 4.3, volume: 0.8, sends: [{ bus: "verb", level: 0.35 }], effects: [{ id: "compressor", params: { threshold: -24, ratio: 4 } }] },
  { id: "pad", name: "Pad", color: "cat-7", file: "track-c.wav", start: 0, out: 12, volume: 0.4, pan: 0.3, sends: [{ bus: "echo", level: 0.25 }] },
];

/** The card's project (plain JSON): n audio tracks (the site's drums, melody, voice, pad) with one clip each, a reverb bus and an echo bus. */
export function mixerProject(n: number): Project {
  let p = emptyProject({ name: "Karıştırıcı", bpm: 120 });
  p = { ...p, buses: [{ id: "verb", name: "Yankı", volume: 0.8, effects: [{ id: "reverb", params: { space: "hall" } }] }, { id: "echo", name: "Eko", volume: 0.7, effects: [{ id: "delay", params: { time: 375, feedback: 0.35 } }] }] };
  for (const t of TRACKS.slice(0, Math.max(1, Math.min(4, n)))) {
    p = addTrack(p, { id: t.id, kind: "audio", name: t.name, color: t.color, volume: t.volume, pan: t.pan, sends: t.sends, effects: t.effects });
    p = addClip(p, { track: t.id, start: t.start, in: 0, out: t.out, src: appUrl(`media/${t.file}`), name: t.name });
  }
  return p;
}

// every option writes a prop of Mixer (tracks is the studio it shows: MarchIDE's bare Mixer gets a studio with that
// many tracks); engine, filter, insertName, onInsertClick, labels and motions are shown in MarchIDE's MixerLab
export default definePlayground<MixerValues>({
  options: [
    { key: "tracks", label: "İz sayısı (studio)", default: 3, min: 1, max: 4, step: 1, prop: false, toCode: () => null, toProps: (x) => ({ studio: studio(mixerProject(Number(x))) }) },
    { key: "width", label: "Şerit genişliği (width)", default: "wide", kind: "segmented", options: [{ value: "wide", label: "geniş" }, { value: "narrow", label: "dar" }] },
    { key: "sends", label: "Gönderme düğmeleri (sends)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "inserts", label: "Araya ekleme yuvaları (inserts)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "buses", label: "Veri yolu şeritleri (buses)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "master", label: "Ana şerit (master)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "arm", label: "Kayda hazır düğmesi (show.arm)", default: true, prop: false, toCode: () => null, toProps: (x, v) => ({ show: { arm: !!x, readout: v.readout } }) },
    { key: "readout", label: "Tepe göstergesi (show.readout)", default: true, prop: false, toCode: () => null, toProps: (x, v) => ({ show: { arm: v.arm, readout: !!x } }) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: (v) => `const s = studio(project), engine = audioEngine(s, { effects: afxEffects })   // march/studio, march/studio/audio
<Mixer studio={s} engine={engine}${v.width === "narrow" ? ' width="narrow"' : ""}${v.sends ? "" : " sends={false}"}${v.inserts ? "" : " inserts={false}"}${v.buses ? "" : " buses={false}"}${v.master ? "" : " master={false}"}${v.arm && v.readout ? "" : ` show={{ ${[v.arm ? "" : "arm: false", v.readout ? "" : "readout: false"].filter(Boolean).join(", ")} }}`}${v.motion ? "" : " motion={false}"}
  onInsertClick={(target, i, ref) => openPicker(target, i, ref)} />`,
});

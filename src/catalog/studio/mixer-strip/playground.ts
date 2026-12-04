import { definePlayground } from "../../spec.ts";
import { appUrl } from "march/base";
import { emptyProject, addTrack, addClip, type Project } from "march/studio/core";
import type { MixerStripValues } from "./demo.tsx";

/** The card's project (plain JSON): one drum track playing the site's beat loop, sending to a reverb bus. */
export function stripProject(): Project {
  let p = emptyProject({ name: "Kanal", bpm: 120 });
  p = { ...p, buses: [{ id: "verb", name: "Yankı", volume: 0.8, effects: [{ id: "reverb", params: { space: "hall" } }] }] };
  p = addTrack(p, { id: "drums", kind: "audio", name: "Davul", color: "cat-1", volume: 0.8, sends: [{ bus: "verb", level: 0.2 }] });
  return addClip(p, { track: "drums", start: 0, in: 0, out: 12, src: appUrl("media/beat.wav"), name: "Davul" });
}

const SHOW = ["meter", "pan", "sends", "inserts", "arm", "readout"] as const;
const show = (v: MixerStripValues): Record<string, boolean> => Object.fromEntries(SHOW.map((k) => [k, v[k]]));
const showCode = (v: MixerStripValues): string | null => { const off = SHOW.filter((k) => !v[k]); return off.length ? `{{ ${off.map((k) => `${k}: false`).join(", ")} }}` : null; };
const part = (key: (typeof SHOW)[number], label: string) => ({
  key, label, default: true, prop: false as const, toCode: () => null, toProps: (_x: unknown, v: MixerStripValues) => ({ show: show(v) }),
});

// every option writes a prop of MixerStrip (the parts are its `show` prop); the controlled values (volume, pan, muted,
// solo, armed, sends, inserts, level), studio binding, labels, motions and the events are shown in MarchIDE's MixerStripLab
export default definePlayground<MixerStripValues>({
  options: [
    { key: "name", label: "Kanal adı (name)", default: "Davul", kind: "text" },
    { key: "color", label: "Renk (color)", default: "cat-1", kind: "chips",
      options: [{ value: "cat-1", label: "cat-1" }, { value: "cat-3", label: "cat-3" }, { value: "cat-5", label: "cat-5" }, { value: "brand-orange", label: "brand-orange" }, { value: "#22d3ee", label: "#22d3ee" }] },
    { key: "width", label: "Genişlik (width)", default: "wide", kind: "segmented", options: [{ value: "wide", label: "geniş" }, { value: "narrow", label: "dar" }] },
    part("meter", "LED ölçer (show.meter)"),
    part("pan", "Pan düğmesi (show.pan)"),
    part("sends", "Gönderme düğmeleri (show.sends)"),
    part("inserts", "Araya ekleme yuvaları (show.inserts)"),
    part("arm", "Kayda hazır (show.arm)"),
    part("readout", "Tepe göstergesi (show.readout)"),
    { key: "floor", label: "Faderin dibi (floor)", default: -60, kind: "segmented", options: [{ value: -60, label: "−60 dB" }, { value: -40, label: "−40 dB" }, { value: -24, label: "−24 dB" }],
      toCode: { "-60": null, "-40": "{-40}", "-24": "{-24}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: (v) => `<MixerStrip studio={s} track="drums" engine={engine}${v.name ? ` name="${v.name}"` : ""} color="${v.color}"${v.width === "narrow" ? ' width="narrow"' : ""}${showCode(v) ? ` show=${showCode(v)}` : ""}${v.floor !== -60 ? ` floor={${v.floor}}` : ""}${v.motion ? "" : " motion={false}"} />
<MixerStrip studio={s} master engine={engine} />`,
});

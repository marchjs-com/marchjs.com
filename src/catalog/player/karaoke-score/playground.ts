import { definePlayground } from "../../spec.ts";

interface Values { singer: string; difficulty: string; lyrics: string; window: number; trace: boolean; noteNames: boolean; octaveFree: boolean; counter: boolean; streak: boolean; rating: boolean; summary: boolean; motion: boolean }

// The lead melody of the site's /media/melody.wav (tools/gen-media.mjs: 120 BPM, times and lengths in beats; bar n
// starts at beat 4n). The lyrics are /media/melody.lrc (our own words). MarchIDE's raw KaraokeScore gets it as `notes`.
export const MELODY = `bpm 120
@4 A4:.5 C5:.5 E5:.5 D5:.25 C5:.25 B4:.5 C5:.5 A4:.75
@8 A4:.5 C5:.5 F5:.5 E5:.25 D5:.25 C5:.5 C5:.25 A4:.5
@12 G5:.5 E5:.5 C5:.5 D5:.5 E5:.5 G5:.75
@16 D5:.5 B4:.5 D5:.5 E5:.5 D5:.5 B4:.5 G4:.75
@24 C5:.5 D5:.5 E5:.5 F5:.5 E5:.5 D5:.5 C5:.5 D5:.25
@28 E5:.5 G5:.5 G5:.5 F5:.25 E5:.25 D5:.5 E5:.5 C5:.75
@32 D5:.5 E5:.5 D5:.5 B4:.5 D5:.5 G5:.5 E5:.5 D5:.25
@36 C5:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4:1.25`;
// /media/melody.lrc as text (the bare component in MarchIDE reads it without a fetch)
export const MELODY_LRC = `[ti:Birlikte söyle]
[ar:March]
[al:marchjs.com örnekleri]
[by:tools/gen-media.mjs]
[length:00:21]
[00:00.00]
[00:02.00]v1: <00:02.00> Sabah <00:02.50> ışığı <00:03.00> pencerede <00:03.88>
[00:04.00]v1: <00:04.00> kahvem <00:04.50> soğudu, <00:05.00> sen <00:05.25> yoksun <00:05.63>
[00:06.00]v2: <00:06.00> Buradayım, <00:06.75> kapıyı <00:07.25> aç <00:07.63>
[00:08.00]v2: <00:08.00> rüzgâr <00:08.50> getirdi <00:09.00> adımı <00:09.88>
[00:10.00]
[00:12.00]v1v2: <00:12.00> Birlikte <00:12.75> söyle, <00:13.25> birlikte <00:13.88>
[00:14.00]v1v2: <00:14.00> şehir <00:14.50> uyansın <00:15.00> sesimizle <00:15.88>
[bg: <00:15.00> uyansın, <00:15.38> uyansın <00:15.88>]
[00:16.00]v1v2: <00:16.00> Martılar <00:16.75> konar <00:17.25> dizeye <00:17.88>
[00:18.00]v1v2: <00:18.00> gün <00:18.25> doğsun <00:18.75> içimizde <00:19.88>
[bg: <00:19.25> içimizde <00:20.00>]
[00:20.00]`;

export default definePlayground<Values>({
  code: { props: { player: "{player}", notes: "{melody}" } },
  options: [
    // the demo singer: a synthesized voice that follows the melody (no microphone needed); "off" leaves the start button
    { key: "singer", label: "Demo şarkıcı (source = demoSinger)", default: "good", prop: "source",
      options: [{ value: "good", label: "iyi söylüyor" }, { value: "shaky", label: "titrek, sık kaçırıyor" }, { value: "low", label: "bir oktav aşağıdan" }, { value: "off", label: "yok (mikrofon düğmesi)" }],
      toProp: () => undefined, toCode: { good: "{singer}", shaky: "{singer}", low: "{singer}", off: null } },
    { key: "difficulty", label: "Zorluk (difficulty)", default: "normal", options: [{ value: "easy", label: "kolay (80 sent)" }, { value: "normal", label: "normal (50 sent)" }, { value: "hard", label: "zor (25 sent)" }],
      toCode: { normal: null }, toProps: (v) => ({ difficulty: v, notes: MELODY }) },
    { key: "lyrics", label: "Sözler (lyricsSrc, lyricsLook)", default: "strip", prop: "lyricsLook",
      options: [{ value: "strip", label: "şerit" }, { value: "single", label: "tek satır" }, { value: "off", label: "yok" }],
      toProps: (v) => (v === "off" ? {} : { lyricsLook: v, lyrics: MELODY_LRC }), toCode: { strip: { lyricsSrc: '"/media/melody.lrc"' }, single: { lyricsSrc: '"/media/melody.lrc"', lyricsLook: '"single"' }, off: null } },
    { key: "window", label: "Şeritteki süre (window)", default: 6, min: 3, max: 12, step: 1, unit: "sn", toCode: (v) => (v === 6 ? null : `{${v}}`) },
    { key: "octaveFree", label: "Her oktav sayılır (octaveFree)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "trace", label: "Ses izi (trace)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "noteNames", label: "Nota adları (noteNames)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "counter", label: "Puan sayacı (counter)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "streak", label: "Seri alevi (streak)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "rating", label: "Satır derecesi (rating)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "summary", label: "Sonda özet kartı (summary)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion; kapalıyken sabit şerit)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

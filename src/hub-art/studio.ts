import type { ArtSet } from "./types.ts";

/** Drawings for the Studio section (topics.ts › "/studio"). */
export const art: ArtSet = {
  // A rack of effect rows: numbered rows, a switch and a dry / wet line on each; the open row unfolds its sliders.
  "effect-chain": [["box", 12, 8, 126, 16, 5], ["dot", 22, 16, 4], ["ln", 32, 13.5, 40, { o: 0.6 }], ["fill", 112, 12, 18, 8, 4],
    ["box", 12, 30, 126, 40, 5, { mv: { y: -2 } }], ["dot", 22, 38, 4, { color: "orange", mv: { y: -2 } }], ["ln", 32, 35.5, 34, { o: 0.6, mv: { y: -2 } }],
    ["fill", 22, 50, 106, 3, 1.5, { o: 0.2, mv: { y: -2 } }], ["fill", 22, 50, 62, 3, 1.5, { mv: { y: -2 } }], ["dot", 84, 51.5, 4, { mv: { x: 14, y: -2 } }],
    ["fill", 22, 60, 106, 3, 1.5, { o: 0.2, mv: { y: -2 } }], ["fill", 22, 60, 38, 3, 1.5, { color: "blue", mv: { y: -2 } }]],
  // One effect's controls: labelled sliders with values, a choice row and a switch.
  "effect-panel": [["ln", 14, 10, 30, { o: 0.5 }], ["fill", 14, 18, 56, 4, 2, { o: 0.2 }], ["fill", 14, 18, 34, 4, 2], ["dot", 48, 20, 4.5, { mv: { x: 10 } }],
    ["ln", 80, 10, 30, { o: 0.5 }], ["fill", 80, 18, 56, 4, 2, { o: 0.2 }], ["fill", 80, 18, 20, 4, 2, { color: "orange" }], ["dot", 100, 20, 4.5, { mv: { x: -8 } }],
    ["box", 14, 36, 122, 16, 8], ["fill", 16, 38, 40, 12, 6, { mv: { x: 40 } }], ["ln", 14, 62, 40, { o: 0.5 }], ["box", 110, 58, 26, 14, 7], ["dot", 129, 65, 5, { mv: { x: -12 } }]],
  // A video split in two: the plain picture and the filtered one, with the handle between.
  "video-fx": [["box", 10, 8, 130, 64, 8], ["shape", "M14 64l30-24 22 16 16-10 26 18z", { o: 0.18 }], ["fill", 75, 10, 63, 60, 6, { o: 0.22, color: "purple" }],
    ["shape", "M76 64l8-6 16 12z", { o: 0.35, color: "pink" }], ["ln", 84, 22, 40, { o: 0.4 }], ["ln", 84, 30, 30, { o: 0.25 }],
    ["fill", 74, 8, 2, 64, 1, { mv: { x: 12 } }], ["dot", 75, 40, 7, { mv: { x: 12 } }]],
  // Tracks on a ruler: clips in rows, a waveform on the audio row, the playhead sweeping back.
  "media-timeline": [["fill", 10, 8, 130, 3, 1.5, { o: 0.2 }], ["box", 10, 16, 56, 14, 4], ["box", 70, 16, 44, 14, 4, { mv: { x: 8 } }], ["fill", 30, 36, 60, 14, 4, { o: 0.35, color: "blue" }], ["fill", 10, 56, 110, 14, 4, { o: 0.25, color: "green" }], ["path", "M14 63l6-4 6 6 6-6 6 5 6-4 6 4 6-5 6 6 6-6 6 4", { o: 0.6, color: "green" }], ["fill", 82, 6, 2, 68, 1, { mv: { x: -30 } }], ["dot", 83, 8, 4, { mv: { x: -30 } }]],
  // A program monitor: the picture with a safe-area frame, the timecode, the transport buttons.
  "video-viewer": [["box", 10, 6, 130, 68, 8], ["shape", "M16 54l28-22 20 14 16-10 30 18z", { o: 0.18 }], ["box", 22, 14, 106, 40, 3, { dash: true, o: 0.5 }], ["ln", 112, 12, 20, { o: 0.5 }], ["fill", 40, 58, 70, 12, 6, { o: 0.25 }], ["dot", 60, 64, 2.5, { o: 0.6 }], ["dot", 75, 64, 4.5, { mv: { scale: 1.3 } }], ["dot", 90, 64, 2.5, { o: 0.6 }]],
  // An editor: top bar with export, the monitor, the bin, and the timeline under them.
  "video-editor": [["fill", 8, 6, 134, 8, 3, { o: 0.2 }], ["fill", 118, 7.5, 20, 5, 2.5, { color: "orange" }], ["box", 8, 18, 92, 34, 5], ["shape", "M12 48l18-14 12 9 10-6 20 11z", { o: 0.2 }], ["box", 104, 18, 38, 34, 5], ["fill", 108, 22, 14, 10, 2, { o: 0.35, color: "purple" }], ["fill", 124, 22, 14, 10, 2, { o: 0.35, color: "pink", mv: { y: 2 } }], ["ln", 108, 38, 28, { o: 0.4 }], ["fill", 8, 57, 60, 7, 3, { o: 0.4, color: "blue" }], ["fill", 70, 57, 40, 7, 3, { o: 0.4, color: "blue", mv: { x: -6 } }], ["fill", 8, 67, 110, 7, 3, { o: 0.3, color: "green" }], ["fill", 54, 55, 2, 21, 1, { mv: { x: 30 } }]],
  // A console: track strips with fader caps and meters, a dashed line before the bus strip, the wider master on the right.
  "mixer": [["box", 8, 6, 134, 68, 6],
    ["fill", 20, 14, 2, 52, 1, { o: 0.25 }], ["fill", 26, 36, 3, 30, 1.5, { color: "green", o: 0.8 }], ["fill", 15, 40, 12, 6, 2, { mv: { y: -10 } }],
    ["fill", 44, 14, 2, 52, 1, { o: 0.25 }], ["fill", 50, 26, 3, 40, 1.5, { color: "green", o: 0.8 }], ["fill", 39, 28, 12, 6, 2, { color: "orange", mv: { y: 8 } }],
    ["fill", 68, 14, 2, 52, 1, { o: 0.25 }], ["fill", 74, 44, 3, 22, 1.5, { color: "green", o: 0.8 }], ["fill", 63, 46, 12, 6, 2, { color: "blue", mv: { y: -14 } }],
    ["path", "M88 12v56", { dash: true, o: 0.4 }],
    ["fill", 100, 14, 2, 52, 1, { o: 0.25 }], ["fill", 95, 34, 12, 6, 2, { color: "purple", mv: { y: 6 } }],
    ["fill", 116, 12, 20, 56, 4, { o: 0.15 }], ["fill", 120, 30, 5, 36, 2, { color: "green" }], ["fill", 127, 22, 5, 44, 2, { color: "green", o: 0.7 }]],
  // One channel: name, pan knob, mute / solo / arm, an LED meter beside the fader.
  "mixer-strip": [["box", 50, 4, 50, 72, 6], ["ln", 58, 11, 34], ["ring", 75, 24, 6], ["path", "M75 24l3-5"],
    ["dot", 63, 37, 4], ["dot", 75, 37, 4, { color: "orange" }], ["dot", 87, 37, 4, { o: 0.3 }],
    ["fill", 60, 46, 4, 24, 2, { color: "green" }], ["fill", 81, 46, 2, 24, 1, { o: 0.25 }], ["fill", 76, 56, 12, 6, 2, { mv: { y: -8 } }]],
  // Soundscape tiles: a rain cloud, a flame, a moon, each with its volume line; the preset chips below.
  "ambient-mixer": [["box", 8, 8, 40, 46, 6], ["shape", "M18 26a6 6 0 0 1 1-12a8 8 0 0 1 15 2a5 5 0 0 1 0 10z", { o: 0.6 }], ["path", "M22 32v4M28 32v4M34 32v4", { color: "blue", mv: { y: 3 } }],
    ["fill", 14, 46, 28, 3, 1.5, { o: 0.25 }], ["fill", 14, 46, 18, 3, 1.5],
    ["box", 55, 8, 40, 46, 6], ["shape", "M75 14c2 6 9 9 9 17a9 9 0 0 1-18 0c0-5 3-7 4-11 2 2 3 4 3 6 2-4 2-8 2-12z", { color: "orange", mv: { scale: 1.08 } }],
    ["fill", 61, 46, 28, 3, 1.5, { o: 0.25 }], ["fill", 61, 46, 10, 3, 1.5, { color: "orange" }],
    ["box", 102, 8, 40, 46, 6], ["shape", "M126 16a10 10 0 1 0 8 16a9 9 0 0 1-8-16z", { color: "purple" }], ["dot", 112, 18, 1.5, { mv: { opacity: 0.2 } }], ["fill", 108, 46, 28, 3, 1.5, { o: 0.25 }],
    ["ln", 8, 66, 50], ["box", 70, 60, 72, 12, 6], ["fill", 72, 62, 20, 8, 4, { mv: { x: 24 } }]],
  // Six pads (one pressed), the chosen sound's waveform, its knobs and the play button.
  "sound-pad": [["fill", 10, 10, 22, 18, 4, { o: 0.3 }], ["fill", 36, 10, 22, 18, 4, { color: "orange", mv: { scale: 0.9 } }], ["fill", 62, 10, 22, 18, 4, { o: 0.3 }],
    ["fill", 10, 32, 22, 18, 4, { o: 0.3 }], ["fill", 36, 32, 22, 18, 4, { o: 0.3 }], ["fill", 62, 32, 22, 18, 4, { o: 0.3 }],
    ["box", 92, 10, 48, 40, 6], ["path", "M96 30h4l2-10 3 20 3-14 3 8 2-4h4l2-2h17", { color: "orange", mv: { y: -2 } }],
    ["ring", 20, 64, 6], ["ring", 40, 64, 6], ["ring", 60, 64, 6], ["fill", 92, 58, 48, 12, 6]],
  // Three knobs, an ADSR curve with handles, and a keyboard with one key lit.
  "synth": [["ring", 22, 20, 9], ["dot", 22, 14, 2.5], ["ring", 48, 20, 9, { color: "orange" }], ["dot", 54, 17, 2.5, { color: "orange", mv: { y: 6 } }], ["ring", 74, 20, 9], ["dot", 68, 17, 2.5],
    ["path", "M90 38 L98 10 L110 22 L126 22 L138 38", { w: 2 }], ["dot", 98, 10, 3, { mv: { x: -4 } }], ["dot", 110, 22, 3, { color: "purple", mv: { y: -6 } }], ["dot", 126, 22, 3],
    ["box", 12, 46, 18, 28, 2], ["box", 30, 46, 18, 28, 2], ["box", 48, 46, 18, 28, 2], ["box", 66, 46, 18, 28, 2], ["box", 84, 46, 18, 28, 2], ["box", 102, 46, 18, 28, 2], ["box", 120, 46, 18, 28, 2],
    ["fill", 68, 48, 14, 24, 2, { o: 0.3, mv: { opacity: 0.9 } }], ["fill", 25, 46, 10, 16, 2], ["fill", 43, 46, 10, 16, 2], ["fill", 79, 46, 10, 16, 2], ["fill", 97, 46, 10, 16, 2], ["fill", 115, 46, 10, 16, 2]],
  // An octave of keys: one white key pressed with a glow, a black key dipping.
  "piano-keys": [["box", 12, 10, 18, 60, 3], ["box", 30, 10, 18, 60, 3], ["box", 48, 10, 18, 60, 3], ["box", 66, 10, 18, 60, 3], ["box", 84, 10, 18, 60, 3], ["box", 102, 10, 18, 60, 3], ["box", 120, 10, 18, 60, 3],
    ["fill", 50, 12, 14, 56, 2, { o: 0.3, mv: { opacity: 1 } }], ["dot", 57, 60, 3, { color: "orange", mv: { scale: 1.8 } }],
    ["fill", 24, 10, 12, 36, 2], ["fill", 42, 10, 12, 36, 2], ["fill", 78, 10, 12, 36, 2], ["fill", 96, 10, 12, 36, 2], ["fill", 114, 10, 12, 36, 2, { color: "pink", mv: { y: 2 } }]],
  // A 4×4 pad grid (one pad hit), and the selected pad's trimmed waveform with two knobs.
  "sampler": [["fill", 14, 4, 16, 16, 4, { color: "orange" }], ["box", 33, 4, 16, 16, 4], ["box", 52, 4, 16, 16, 4], ["box", 71, 4, 16, 16, 4],
    ["box", 14, 23, 16, 16, 4], ["fill", 33, 23, 16, 16, 4, { color: "blue", mv: { scale: 0.85 } }], ["box", 52, 23, 16, 16, 4], ["box", 71, 23, 16, 16, 4],
    ["box", 14, 42, 16, 16, 4], ["box", 33, 42, 16, 16, 4], ["fill", 52, 42, 16, 16, 4, { color: "green", o: 0.6 }], ["box", 71, 42, 16, 16, 4],
    ["box", 14, 61, 16, 16, 4], ["box", 33, 61, 16, 16, 4], ["box", 52, 61, 16, 16, 4], ["fill", 71, 61, 16, 16, 4, { color: "purple", o: 0.6 }],
    ["path", "M96 30 l4 -10 4 18 4 -24 4 28 4 -16 4 10 4 -6 4 4 4 -2 4 1"], ["fill", 100, 10, 2, 40, 1, { mv: { x: 6 } }], ["ring", 106, 64, 7], ["ring", 128, 64, 7, { color: "blue" }]],
  // Instrument rows of steps, some lit, with the playhead sweeping across.
  "step-sequencer": [["ln", 8, 15, 16], ["ln", 8, 31, 16], ["ln", 8, 47, 16], ["ln", 8, 63, 16],
    ["fill", 30, 10, 11, 10, 2, { color: "orange" }], ["box", 44, 10, 11, 10, 2], ["box", 58, 10, 11, 10, 2], ["box", 72, 10, 11, 10, 2], ["fill", 86, 10, 11, 10, 2, { color: "orange" }], ["box", 100, 10, 11, 10, 2], ["box", 114, 10, 11, 10, 2], ["box", 128, 10, 11, 10, 2],
    ["box", 30, 26, 11, 10, 2], ["box", 44, 26, 11, 10, 2], ["fill", 58, 26, 11, 10, 2, { color: "blue" }], ["box", 72, 26, 11, 10, 2], ["box", 86, 26, 11, 10, 2], ["box", 100, 26, 11, 10, 2], ["fill", 114, 26, 11, 10, 2, { color: "blue" }], ["box", 128, 26, 11, 10, 2],
    ["fill", 30, 42, 11, 10, 2, { o: 0.6 }], ["box", 44, 42, 11, 10, 2], ["fill", 58, 42, 11, 10, 2, { o: 0.6 }], ["box", 72, 42, 11, 10, 2], ["fill", 86, 42, 11, 10, 2, { o: 0.6 }], ["box", 100, 42, 11, 10, 2], ["fill", 114, 42, 11, 10, 2, { o: 0.6 }], ["box", 128, 42, 11, 10, 2],
    ["box", 30, 58, 11, 10, 2], ["box", 44, 58, 11, 10, 2], ["box", 58, 58, 11, 10, 2], ["fill", 72, 58, 11, 10, 2, { color: "green" }], ["box", 86, 58, 11, 10, 2], ["box", 100, 58, 11, 10, 2], ["box", 114, 58, 11, 10, 2], ["fill", 128, 58, 11, 10, 2, { color: "green" }],
    ["fill", 28, 6, 2, 66, 1, { mv: { x: 56 } }]],
  // A metronome: the pyramid with its arm and bob, a BPM readout, the beat dots with the lit one moving, the tempo knob.
  "metronome": [["shape", "M20 72l14-62h18l14 62z", { o: 0.15 }], ["path", "M43 64L56 20", { w: 2.2 }], ["dot", 56, 20, 5, { color: "orange" }],
    ["ln", 84, 16, 40], ["dot", 88, 40, 3, { o: 0.35 }], ["dot", 100, 40, 3, { o: 0.35 }], ["dot", 112, 40, 3, { o: 0.35 }], ["dot", 124, 40, 3, { o: 0.35 }],
    ["dot", 88, 40, 5, { mv: { x: 36 } }], ["ring", 104, 62, 9], ["path", "M104 62l5-6"]],
  // A tuner: a half dial with the green in-tune zone, the needle, the note, and the strobe band drifting.
  "tuner": [["path", "M25 60a50 50 0 0 1 100 0", { w: 2 }], ["path", "M70 10.3a50 50 0 0 1 10 0", { color: "green", w: 4 }],
    ["path", "M75 60L66 20", { w: 2.2 }], ["dot", 75, 60, 4], ["ln", 66, 44, 18, { o: 0.6 }],
    ["fill", 30, 70, 90, 4, 2, { o: 0.2 }], ["fill", 40, 70, 20, 4, 2, { mv: { x: 50 } }]],
  // A granular pad: the waveform under the pad, the puck that moves, grains flying up, four knobs.
  "granular-pad": [["box", 10, 6, 130, 58, 6], ["path", "M16 32v8M22 28v17M28 24v23M34 25v23M40 29v14M46 29v15M52 23v25M58 22v28M64 26v20M70 32v8M76 26v20M82 24v24M88 26v21M94 30v12M100 30v12M106 28v16M112 28v16M118 30v12M124 32v8M130 31v11", { o: 0.35 }],
    ["dot", 50, 18, 2, { o: 0.5 }], ["dot", 62, 14, 1.5, { o: 0.4 }], ["dot", 70, 22, 2.5, { color: "orange", o: 0.6 }],
    ["ring", 58, 36, 7, { w: 2, mv: { x: 30, y: -10 } }], ["ring", 30, 72, 5], ["ring", 60, 72, 5], ["ring", 90, 72, 5], ["ring", 120, 72, 5]],
};

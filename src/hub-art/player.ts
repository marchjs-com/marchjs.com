import type { ArtSet } from "./types.ts";

/** Drawings for the Player and captions section (topics.ts › "/player"). */
export const art: ArtSet = {
  // A round play button; the triangle grows into its pause bars on hover.
  "play-button": [["ring", 75, 40, 24, { w: 2 }], ["ring", 75, 40, 30, { o: 0.25, dash: true, mv: { rotate: 90 } }], ["shape", "M68 28l18 12-18 12z", { mv: { scale: 1.12 } }]],
  // Elapsed / remaining: two times and a thin line between them.
  "time-display": [["box", 18, 22, 114, 36, 18], ["fill", 30, 34, 34, 12, 4, { o: 0.85 }], ["ln", 74, 37.5, 10, { o: 0.25 }], ["fill", 92, 34, 30, 12, 4, { o: 0.3, mv: { x: -2 } }]],
  // A seek bar: buffered part, played part, chapter gaps, a thumb with its hover preview.
  seekbar: [["fill", 12, 50, 126, 6, 3, { o: 0.15 }], ["fill", 12, 50, 92, 6, 3, { o: 0.3 }], ["fill", 12, 50, 62, 6, 3], ["dot", 74, 53, 6, { mv: { x: 10 } }], ["box", 54, 12, 40, 28, 5, { mv: { x: 10 } }], ["ln", 62, 44, 24, { mv: { x: 10 } }]],
  // A speaker with its waves and a level slider.
  "volume-control": [["shape", "M22 33h9l12-10v34l-12-10h-9z"], ["path", "M50 31a12 12 0 0 1 0 18", { mv: { opacity: 1 } }], ["path", "M56 25a20 20 0 0 1 0 30", { o: 0.5, mv: { opacity: 1 } }], ["fill", 72, 37, 62, 6, 3, { o: 0.2 }], ["fill", 72, 37, 40, 6, 3], ["dot", 112, 40, 6, { mv: { x: 10 } }]],
  // Speed chips: 1× chosen, 1.5× and 2× beside it.
  "speed-control": [["box", 12, 26, 38, 28, 14], ["fill", 56, 26, 38, 28, 14, { mv: { x: 4 } }], ["box", 100, 26, 38, 28, 14], ["ln", 22, 37.5, 18], ["ln", 110, 37.5, 18]],
  // A rotary knob with its arc of value.
  knob: [["path", "M53 58a28 28 0 1 1 44 0", { o: 0.25, w: 4 }], ["path", "M53 58a28 28 0 0 1 22-44", { w: 4 }], ["ring", 75, 38, 18], ["path", "M75 38v-12", { w: 2.5, mv: { rotate: 60 } }]],
  // A jog wheel: outer ring with grip dots, the inner disc turning.
  "jog-wheel": [["ring", 75, 40, 30, { w: 2 }], ["ring", 75, 40, 14, { o: 0.4 }], ["dot", 75, 16, 3, { mv: { rotate: 45 } }], ["dot", 99, 40, 3, { o: 0.4, mv: { rotate: 45 } }], ["dot", 51, 40, 3, { o: 0.4, mv: { rotate: 45 } }]],
  // A player: cover, title lines, seek line and a play button.
  "audio-player": [["box", 10, 12, 130, 56, 10], ["fill", 18, 20, 40, 40, 6, { o: 0.25, color: "purple" }], ["ln", 66, 22, 50, { o: 0.7 }], ["ln", 66, 32, 34], ["fill", 66, 48, 52, 4, 2, { o: 0.2 }], ["fill", 66, 48, 30, 4, 2], ["dot", 126, 50, 7, { mv: { scale: 1.2 } }]],
  // A video frame: picture, caption line, controls bar.
  "video-player": [["box", 10, 8, 130, 64, 8], ["shape", "M14 62l30-26 22 18 16-12 54 20z", { o: 0.18 }], ["shape", "M68 26l14 9-14 9z", { mv: { scale: 1.2 } }], ["fill", 46, 52, 58, 6, 3, { o: 0.6 }], ["fill", 16, 64, 118, 3, 1.5, { o: 0.3 }]],
  // A queue: rows with covers, the playing one highlighted, one being dragged.
  playlist: [["fill", 14, 10, 122, 16, 4, { o: 0.15 }], ["fill", 18, 13, 10, 10, 2], ["ln", 34, 15.5, 60, { o: 0.7 }], ["fill", 18, 33, 10, 10, 2, { o: 0.3 }], ["ln", 34, 35.5, 50], ["box", 14, 50, 122, 18, 4, { mv: { y: -6 } }], ["fill", 18, 54, 10, 10, 2, { o: 0.3, mv: { y: -6 } }], ["ln", 34, 56.5, 70, { mv: { y: -6 } }]],
  // Equalizer: band sliders and the curve through them.
  equalizer: [["fill", 22, 12, 4, 56, 2, { o: 0.15 }], ["fill", 50, 12, 4, 56, 2, { o: 0.15 }], ["fill", 78, 12, 4, 56, 2, { o: 0.15 }], ["fill", 106, 12, 4, 56, 2, { o: 0.15 }], ["fill", 134, 12, 4, 56, 2, { o: 0.15 }], ["path", "M24 30C38 30 40 50 52 50s28-28 28-28 14 22 28 22 18-16 28-16", { w: 2, mv: { y: -4 } }], ["dot", 24, 30, 4], ["dot", 52, 50, 4], ["dot", 80, 22, 4], ["dot", 108, 44, 4], ["dot", 136, 28, 4]],
  // Lyrics: the sung line large, a word lit, the next lines faded.
  "lyrics-view": [["ln", 24, 14, 70, { o: 0.2 }], ["fill", 24, 30, 30, 8, 4], ["fill", 58, 30, 44, 8, 4, { o: 0.35, mv: { opacity: 1 } }], ["ln", 24, 50, 90, { o: 0.3 }], ["ln", 24, 62, 60, { o: 0.2 }]],
  // Captions on a picture, in two languages.
  "caption-overlay": [["box", 10, 8, 130, 64, 8], ["fill", 36, 44, 78, 8, 3, { o: 0.75, mv: { y: -3 } }], ["fill", 48, 56, 54, 7, 3, { o: 0.35, color: "orange", mv: { y: -3 } }]],
  // A transcript: speakers (dots) with their lines, one word found.
  "transcript-view": [["dot", 20, 18, 5, { color: "blue" }], ["ln", 32, 15.5, 90, { o: 0.6 }], ["ln", 32, 25, 60], ["dot", 20, 44, 5, { color: "pink" }], ["ln", 32, 41.5, 40], ["fill", 76, 40, 26, 8, 3, { color: "gold", mv: { scale: 1.1 } }], ["ln", 32, 51, 84]],
  // A caption editor: waveform with cue blocks to drag.
  "caption-editor": [["path", "M10 40h6l3-12 4 22 4-18 4 14 4-8 4 4h6l3-16 4 26 4-20 4 12 4-6h8l3-10 4 20 4-14 4 8h8l3-12 4 18 4-10h12", { o: 0.4 }], ["box", 24, 54, 34, 14, 4, { mv: { x: 6 } }], ["fill", 66, 54, 44, 14, 4, { o: 0.35 }], ["path", "M74 8v64", { color: "orange", w: 2 }]],
  // Share a moment: a seek line with a marked time and a link bubble.
  "moment-share": [["fill", 14, 56, 122, 4, 2, { o: 0.2 }], ["fill", 14, 56, 58, 4, 2], ["dot", 72, 58, 5], ["box", 46, 14, 64, 26, 13, { mv: { y: -4 } }], ["path", "M64 27h8m6 0h14", { mv: { y: -4 } }], ["path", "M72 40l0 10", { o: 0.4, dash: true }]],
  // A lyric card: a square in cover colours with quoted lines.
  "lyric-card": [["fill", 40, 6, 70, 68, 10, { o: 0.25, color: "pink", mv: { rotate: -4 } }], ["path", "M52 22c0-4 3-6 6-6m6 6c0-4 3-6 6-6", { w: 2 }], ["ln", 52, 34, 46, { o: 0.8 }], ["ln", 52, 44, 36, { o: 0.8 }], ["ln", 52, 60, 22]],
  // Listening together: two avatars and the shared wave.
  "listen-together": [["dot", 30, 40, 12, { color: "blue", mv: { x: 4 } }], ["dot", 120, 40, 12, { color: "green", mv: { x: -4 } }], ["path", "M48 40c6-10 10-10 14 0s8 10 14 0 8-10 14 0 8 10 12 0", { w: 2 }]],
  // Timed comments: avatars standing on the waveform at their seconds.
  "timed-comments": [["path", "M10 56h6l3-10 4 18 4-14 4 10 4-6h8l3-12 4 20 4-14 4 8h8l3-10 4 16 4-12 4 6h10l3-8 4 12 4-8h14", { o: 0.35 }], ["dot", 36, 24, 7, { color: "orange", mv: { y: -3 } }], ["path", "M36 31v12", { o: 0.4 }], ["dot", 92, 18, 7, { color: "purple", mv: { y: -3 } }], ["path", "M92 25v18", { o: 0.4 }], ["box", 100, 10, 36, 16, 8, { o: 0.7 }]],
};

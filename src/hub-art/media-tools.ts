import type { ArtSet } from "./types.ts";

/** Drawings for the Media library and tools section (topics.ts › "/media-tools"). */
export const art: ArtSet = {
  // A folder rail, a grid of thumbnails; one tile is selected and lifts.
  "media-library": [["box", 10, 10, 30, 60, 6], ["ln", 15, 20, 18], ["ln", 15, 30, 14, { o: 0.6 }], ["ln", 15, 40, 16, { o: 0.35 }], ["fill", 48, 10, 26, 18, 4, { o: 0.3 }], ["fill", 78, 10, 26, 18, 4, { color: "orange", o: 0.5 }], ["fill", 108, 10, 30, 18, 4, { o: 0.3, mv: { y: -3, scale: 1.06 } }], ["fill", 48, 32, 26, 18, 4, { color: "blue", o: 0.45 }], ["fill", 78, 32, 26, 18, 4, { o: 0.3 }], ["fill", 108, 32, 30, 18, 4, { color: "green", o: 0.4 }], ["ln", 48, 60, 56, { o: 0.35 }]],
  // Three rows going up, each with a filling bar; a ring in the corner.
  "upload-queue": [["box", 10, 8, 128, 64, 8], ["ln", 20, 18, 60], ["fill", 20, 26, 80, 4, 2, { mv: { scale: 1.08 } }], ["ln", 20, 38, 50, { o: 0.6 }], ["fill", 20, 46, 50, 4, 2, { color: "orange" }], ["ln", 20, 56, 40, { o: 0.35 }], ["ring", 120, 40, 10, { w: 3 }]],
  // One file in flight: thumbnail, name, bar, an arrow.
  "transfer-row": [["box", 10, 24, 130, 32, 8], ["fill", 16, 30, 20, 20, 4, { color: "blue", o: 0.5 }], ["ln", 42, 32, 60], ["fill", 42, 44, 70, 4, 2, { mv: { scale: 1.1 } }], ["path", "M128 46v-12m-5 5l5-5 5 5", { w: 2 }]],
  // A poster with a play button and a small notice line; nothing loads until the click.
  "safe-embed": [["box", 14, 8, 122, 64, 8], ["fill", 14, 8, 122, 64, 8, { o: 0.15 }], ["ring", 75, 36, 14, { w: 2, mv: { scale: 1.12 } }], ["path", "M71 29l11 7-11 7z", { w: 2 }], ["ln", 24, 60, 80, { o: 0.5 }]],
  // One picture becomes a story, a square and a wide cover.
  "share-outputs": [["box", 12, 10, 26, 46, 4], ["box", 46, 18, 34, 34, 4, { mv: { y: -3 } }], ["box", 88, 24, 50, 28, 4], ["dot", 25, 30, 4, { color: "orange" }], ["dot", 63, 34, 4, { color: "orange" }], ["dot", 113, 37, 4, { color: "orange" }], ["ln", 46, 64, 60, { o: 0.35 }]],
  // A video frame with a translucent stats panel: lines of numbers and a small live graph.
  "media-inspector": [["fill", 8, 8, 134, 64, 6, { o: 0.15 }], ["box", 16, 14, 64, 52, 5], ["ln", 22, 22, 30], ["ln", 22, 31, 40, { o: 0.6 }], ["ln", 22, 40, 26, { o: 0.6 }],
    ["path", "M22 58l8-6 7 3 8-9 7 5 8-8 10 4", { w: 2, color: "green", mv: { y: -2 } }], ["fill", 92, 14, 40, 10, 5, { color: "blue", o: 0.6 }]],
  // A matrix of codecs: rows of names, columns of dots; one column glows.
  "codec-support": [["ln", 12, 14, 26], ["ln", 12, 30, 22], ["ln", 12, 46, 30], ["ln", 12, 62, 18],
    ["dot", 62, 16, 4, { color: "green" }], ["dot", 84, 16, 4, { color: "green" }], ["dot", 106, 16, 4, { o: 0.3 }], ["dot", 128, 16, 4, { color: "green" }],
    ["dot", 62, 32, 4, { color: "green" }], ["dot", 84, 32, 4, { o: 0.3 }], ["dot", 106, 32, 4, { color: "green", mv: { scale: 1.3 } }], ["dot", 128, 32, 4, { o: 0.3 }],
    ["dot", 62, 48, 4, { color: "orange" }], ["dot", 84, 48, 4, { color: "green" }], ["dot", 106, 48, 4, { color: "green" }], ["dot", 128, 48, 4, { color: "green" }],
    ["dot", 62, 64, 4, { o: 0.3 }], ["dot", 84, 64, 4, { color: "green" }], ["dot", 106, 64, 4, { o: 0.3 }], ["dot", 128, 64, 4, { color: "green" }]],
  // A file and a gauge: the bar shrinks under the target tick.
  "size-target": [["box", 14, 12, 34, 44, 4], ["path", "M38 12v10h10", { w: 1.6 }], ["ln", 20, 34, 20, { o: 0.5 }],
    ["fill", 60, 30, 78, 8, 4, { o: 0.2 }], ["fill", 60, 30, 46, 8, 4, { color: "green", mv: { scale: 0.85 } }], ["path", "M114 24v20", { w: 2, color: "orange" }], ["ln", 60, 54, 50, { o: 0.4 }]],
  // A split before / after view with a handle, and a score meter below.
  "quality-compare": [["fill", 12, 8, 62, 50, 5, { o: 0.25 }], ["fill", 76, 8, 62, 50, 5, { color: "blue", o: 0.35 }], ["path", "M75 6v54", { w: 2, mv: { x: 8 } }],
    ["ring", 75, 33, 6, { w: 2, mv: { x: 8 } }], ["fill", 12, 66, 126, 5, 2.5, { o: 0.2 }], ["fill", 12, 66, 98, 5, 2.5, { color: "green" }]],
  // A strip of frames; a band in the middle flashes and is marked.
  "flash-report": [["fill", 10, 20, 130, 18, 4, { o: 0.15 }], ["fill", 54, 20, 30, 18, 2, { color: "orange", o: 0.7, mv: { opacity: 0.3 } }],
    ["path", "M75 46l-6 10h8l-6 10", { w: 2, color: "orange" }], ["ln", 10, 52, 40, { o: 0.5 }], ["ln", 92, 52, 46, { o: 0.35 }]],
  // A round button with a progress ring filling around a down arrow.
  "offline-button": [["ring", 75, 40, 24, { w: 2, o: 0.25 }], ["path", "M75 16a24 24 0 0 1 22 33", { w: 3.5, mv: { rotate: 40 } }], ["path", "M75 30v18m-7-7l7 7 7-7", { w: 2.4 }], ["ln", 60, 72, 30, { o: 0.4 }]],
  // A list of saved media with posters and a quota bar at the bottom.
  "download-queue": [["fill", 12, 8, 22, 14, 3, { color: "blue", o: 0.5 }], ["ln", 40, 10, 60], ["fill", 40, 17, 70, 3, 1.5, { mv: { scale: 1.08 } }],
    ["fill", 12, 30, 22, 14, 3, { color: "purple", o: 0.5 }], ["ln", 40, 33, 50], ["ln", 40, 40, 30, { o: 0.4 }],
    ["fill", 12, 52, 22, 14, 3, { color: "green", o: 0.5 }], ["ln", 40, 55, 44], ["ln", 40, 62, 26, { o: 0.4 }], ["fill", 12, 72, 126, 4, 2, { o: 0.2 }], ["fill", 12, 72, 40, 4, 2, { color: "orange" }]],
};

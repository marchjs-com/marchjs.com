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
};

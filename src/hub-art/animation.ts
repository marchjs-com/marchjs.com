import type { ArtSet } from "./types.ts";

/** Drawings for the Animation engine section (topics.ts › "/animation"). */
export const art: ArtSet = {
  // One engine driving three targets: a card, a wave and a gradient.
  "engine": [["path", "M35 40c30 0 30-25 60-25", { o: 0.5 }], ["path", "M35 40h60", { o: 0.5 }], ["path", "M35 40c30 0 30 25 60 25", { o: 0.5 }], ["ring", 22, 40, 13, { o: 0.3, mv: { scale: 1.2 } }], ["dot", 22, 40, 8], ["box", 98, 6, 40, 18, 5], ["ln", 105, 12.500, 22], ["box", 98, 31, 40, 18, 5], ["path", "M104 40c5-8 9-8 14 0s9 8 14 0"], ["fill", 98, 56, 40, 18, 5, { o: 0.35 }]],
  // Keyframe diamonds flowing into one stylesheet file.
  "keyframes-css": [["shape", "M22 34l6 6-6 6-6-6z"], ["shape", "M42 34l6 6-6 6-6-6z", { o: 0.6 }], ["shape", "M62 34l6 6-6 6-6-6z", { o: 0.35 }], ["path", "M72 40h10m-4-4 4 4-4 4", { mv: { x: 3 } }], ["path", "M88 8h30l16 16v48H88z"], ["path", "M118 8v16h16"], ["ln", 96, 34, 28, { o: 0.6 }], ["ln", 96, 45, 22], ["ln", 96, 56, 30]],
};

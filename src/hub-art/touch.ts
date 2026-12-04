import type { ArtSet } from "./types.ts";

/** Drawings for the Touch section (topics.ts › "/touch"). */
export const art: ArtSet = {
  // Two rows; the first slides aside over a red delete action.
  "swipe-actions": [["fill", 100, 10, 40, 26, 6, { color: "pink" }], ["box", 10, 10, 96, 26, 6, { mv: { x: -12 } }], ["ln", 18, 23, 50, { mv: { x: -12 } }],
    ["box", 10, 44, 130, 26, 6], ["ln", 18, 57, 64, { o: 0.4 }]],
  // A phone whose content slid down toward the thumb.
  "one-handed": [["box", 50, 2, 50, 76, 9], ["fill", 54, 30, 42, 44, 5, { color: "blue", o: 0.3, mv: { y: 4 } }], ["ln", 60, 40, 28, { mv: { y: 4 } }], ["dot", 75, 74, 3, { o: 0.4 }]],
  // A card with a finger tapping it and a ripple.
  "gesture-hint": [["box", 16, 10, 118, 60, 8], ["ring", 75, 40, 12, { color: "purple", mv: { scale: 1.4, opacity: 0.3 } }], ["dot", 75, 40, 5, { color: "purple" }]],
};

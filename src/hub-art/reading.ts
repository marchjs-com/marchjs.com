import type { ArtSet } from "./types.ts";

/** Drawings for the Reading and teaching section (topics.ts › "/reading"). */
export const art: ArtSet = {
  // Letters arriving one by one, a caret at the end.
  "kinetic-text": [["ln", 20, 36, 30], ["ln", 54, 36, 22, { o: 0.25, mv: { x: 4, opacity: 1 } }], ["ln", 80, 36, 16, { o: 0.12, mv: { x: 6, opacity: 0.8 } }], ["fill", 100, 30, 3, 13, 1]],
  // Text riding an arc.
  "text-on-path": [["path", "M 20 62 Q 75 4 130 62", { o: 0.35, dash: true }], ["path", "M 32 50 Q 75 14 118 50", { w: 5, mv: { rotate: -4 } }]],
  // A word circled by hand.
  "hand-mark": [["ln", 40, 40, 70], ["path", "M 36 30 C 60 18 120 20 118 40 C 116 58 50 60 34 46 C 26 38 40 26 52 24", { color: "orange", mv: { scale: 1.05 } }]],
  // A paragraph with a small number and a side note.
  "footnote": [["ln", 14, 22, 80], ["ln", 14, 34, 70], ["dot", 88, 30, 4], ["ln", 14, 46, 76], ["box", 104, 18, 36, 34, 4, { mv: { x: -2 } }], ["ln", 110, 28, 22]],
  // A dotted word with its tip above.
  "glossary-term": [["fill", 44, 8, 62, 24, 6, { o: 0.9, mv: { y: -2 } }], ["ln", 52, 52, 46], ["path", "M 52 60 L 98 60", { dash: true }]],
  // A blurred bar between words.
  "spoiler": [["ln", 14, 40, 30], ["fill", 50, 33, 50, 14, 4, { o: 0.55, mv: { opacity: 0.1 } }], ["ln", 106, 40, 30]],
  // Two lines and a globe with a switch.
  "translated-text": [["ln", 14, 24, 110], ["ln", 14, 36, 90], ["ring", 20, 56, 6, { color: "blue" }], ["ln", 32, 56, 50, { o: 0.3 }], ["fill", 88, 50, 36, 12, 6, { mv: { x: 2 } }]],
  // A card with an image on top.
  "link-preview": [["box", 30, 6, 90, 68, 7], ["fill", 30, 6, 90, 34, 7, { color: "purple", o: 0.4 }], ["ln", 38, 50, 60], ["ln", 38, 62, 44, { o: 0.25 }]],
  // A frame with a shield and a load button.
  "consent-embed": [["box", 14, 6, 122, 68, 7], ["dot", 75, 26, 6, { color: "green" }], ["fill", 54, 46, 42, 14, 7, { mv: { scale: 1.08 } }]],
  // Code with one lit line beside a list of notes.
  "code-walkthrough": [["box", 10, 6, 78, 68, 6], ["ln", 18, 20, 50], ["fill", 14, 30, 70, 10, 2, { o: 0.4, mv: { y: 12 } }], ["ln", 18, 48, 40], ["ln", 18, 60, 56], ["dot", 104, 22, 5], ["ln", 112, 22, 26], ["dot", 104, 46, 5, { o: 0.4 }], ["ln", 112, 46, 22]],
  // A dark terminal with a prompt and a caret.
  "terminal-demo": [["fill", 14, 8, 122, 64, 7, { o: 0.85 }], ["dot", 24, 17, 2.5, { color: "pink" }], ["dot", 32, 17, 2.5, { color: "gold" }], ["dot", 40, 17, 2.5, { color: "green" }], ["ln", 24, 36, 60, { color: "green", o: 0.9 }], ["ln", 24, 50, 40, { o: 0.6 }], ["fill", 68, 46, 6, 9, 1, { color: "green", mv: { opacity: 0 } }]],
};

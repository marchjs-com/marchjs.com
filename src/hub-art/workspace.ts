import type { ArtSet } from "./types.ts";

/** Drawings for the Selection and data work section (topics.ts › "/workspace"). */
export const art: ArtSet = {
  // A grid of tiles, two picked, a raised bar under them.
  "bulk-action-bar": [["box", 14, 6, 30, 22, 4, { color: "blue" }], ["box", 50, 6, 30, 22, 4, { color: "blue" }], ["box", 86, 6, 30, 22, 4], ["box", 122, 6, 20, 22, 4, { o: 0.4 }], ["fill", 30, 46, 90, 18, 9, { mv: { y: -3 } }], ["ln", 40, 55, 20, { o: 0.5 }], ["dot", 108, 55, 3, { color: "pink" }]],
  // A row of pills, one filled, a fading edge.
  "filter-chip-bar": [["fill", 12, 30, 34, 16, 8, { color: "blue", mv: { scale: 1.06 } }], ["box", 52, 30, 30, 16, 8], ["box", 88, 30, 36, 16, 8], ["box", 130, 30, 20, 16, 8, { o: 0.3 }]],
  // A list with a letter rail and a bubble.
  "index-rail": [["ln", 16, 18, 80], ["ln", 16, 32, 70], ["ln", 16, 46, 84], ["ln", 16, 60, 64], ["fill", 128, 8, 8, 64, 4, { o: 0.35 }], ["dot", 108, 40, 9, { color: "orange", mv: { y: -10 } }]],
  // Two group headers with rows under them.
  "grouped-list": [["fill", 10, 8, 130, 10, 3, { o: 0.5 }], ["ln", 18, 26, 90], ["ln", 18, 36, 70], ["fill", 10, 46, 130, 10, 3, { o: 0.5, mv: { y: -2 } }], ["ln", 18, 64, 80]],
  // A search field and results with marked words.
  "search-results": [["box", 12, 6, 126, 16, 8], ["ring", 22, 14, 4], ["ln", 12, 36, 60], ["fill", 74, 32, 26, 8, 2, { color: "gold", o: 0.7, mv: { opacity: 0.3 } }], ["ln", 12, 52, 96], ["ln", 12, 66, 72, { o: 0.4 }]],
  // A round button with three actions fanned above it.
  "speed-dial": [["dot", 120, 62, 11, { color: "purple" }], ["dot", 120, 36, 6, { mv: { y: 4 } }], ["dot", 100, 44, 6, { mv: { x: 4, y: 4 } }], ["dot", 94, 64, 6, { mv: { x: 4 } }], ["ln", 52, 36, 40, { o: 0.4 }]],
  // A boss card on top, two cards below joined by elbows.
  "org-chart": [["box", 55, 6, 40, 18, 4], ["path", "M 75 24 V 34 H 35 V 44 M 75 34 H 115 V 44", { o: 0.5 }], ["box", 15, 44, 40, 18, 4, { mv: { y: 2 } }], ["box", 95, 44, 40, 18, 4, { color: "orange", mv: { y: 2 } }]],
  // A centre pill with curved branches both ways.
  "mind-map": [["fill", 55, 32, 40, 16, 8], ["path", "M 95 40 C 110 40 110 18 125 18", { color: "blue" }], ["path", "M 95 40 C 110 40 110 62 125 62", { color: "green" }], ["path", "M 55 40 C 40 40 40 22 25 22", { color: "orange", mv: { x: -2 } }], ["path", "M 55 40 C 40 40 40 58 25 58", { color: "purple" }]],
  // An indented list with guide lines and status dots.
  "dependency-tree": [["ln", 18, 14, 60], ["path", "M 22 18 V 66", { o: 0.3 }], ["dot", 34, 30, 3, { color: "gold" }], ["ln", 42, 30, 50], ["path", "M 38 34 V 54", { o: 0.3 }], ["dot", 50, 46, 3, { color: "pink", mv: { scale: 1.3 } }], ["ln", 58, 46, 40], ["dot", 34, 62, 3, { color: "green" }], ["ln", 42, 62, 46]],
  // A couple joined by a line, two children below.
  "family-tree": [["box", 30, 6, 36, 18, 4], ["box", 84, 6, 36, 18, 4], ["ln", 66, 15, 18], ["path", "M 75 15 V 36 H 45 V 48 M 75 36 H 105 V 48", { o: 0.5 }], ["box", 27, 48, 36, 18, 4, { color: "green", mv: { y: 2 } }], ["box", 87, 48, 36, 18, 4]],
  // A file sliding into a table with a check.
  "import-wizard": [["box", 12, 14, 34, 46, 4], ["ln", 18, 26, 20], ["ln", 18, 36, 16], ["path", "M 54 38 L 70 38", { mv: { x: 4 } }], ["box", 78, 10, 60, 56, 5], ["ln", 84, 22, 48, { o: 0.3 }], ["ln", 84, 34, 48, { o: 0.3 }], ["ln", 84, 46, 48, { o: 0.3 }], ["dot", 132, 62, 6, { color: "green", mv: { scale: 1.15 } }]],
  // A dialog with ticked column rows and a download arrow.
  "export-dialog": [["box", 22, 6, 106, 68, 7], ["fill", 30, 18, 6, 6, 1, { color: "blue" }], ["ln", 42, 21, 40], ["fill", 30, 32, 6, 6, 1, { color: "blue" }], ["ln", 42, 35, 34], ["fill", 30, 46, 6, 6, 1, { o: 0.25 }], ["ln", 42, 49, 28, { o: 0.3 }], ["path", "M 108 22 L 108 46 M 100 38 L 108 46 L 116 38", { color: "orange", mv: { y: 3 } }], ["fill", 92, 58, 30, 9, 4]],
  // Tiles of different sizes packed tightly.
  "bento-grid": [["fill", 14, 8, 58, 40, 5, { color: "orange", o: 0.8, mv: { y: -2 } }], ["fill", 76, 8, 28, 18, 4, { o: 0.5 }], ["fill", 108, 8, 28, 40, 4, { color: "purple", o: 0.6 }], ["fill", 76, 30, 28, 18, 4, { color: "blue", o: 0.6 }], ["fill", 14, 52, 28, 20, 4, { o: 0.4 }], ["fill", 46, 52, 90, 20, 4, { color: "green", o: 0.55, mv: { x: 2 } }]],
};

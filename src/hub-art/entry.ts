import type { ArtSet } from "./types.ts";

/** Drawings for the Entry section (topics.ts › "/entry"). */
export const art: ArtSet = {
  // A field with three coloured tag pills; the last one pops in on hover.
  "tag-input": [["box", 10, 24, 130, 30, 8], ["fill", 16, 31, 34, 16, 8, { color: "blue" }], ["fill", 54, 31, 40, 16, 8, { color: "green" }],
    ["fill", 98, 31, 30, 16, 8, { color: "pink", mv: { scale: 1.12 } }]],
  // A text line with a highlighted @name and the suggestion list under the caret.
  "mention-input": [["box", 10, 8, 130, 22, 6], ["ln", 16, 19, 30], ["fill", 50, 13, 40, 12, 3, { color: "purple", o: 0.8 }], ["box", 50, 34, 74, 40, 6, { mv: { y: -3 } }],
    ["dot", 60, 46, 4, { color: "orange" }], ["ln", 68, 46, 44], ["dot", 60, 62, 4, { color: "blue", o: 0.6 }], ["ln", 68, 62, 36, { o: 0.3 }]],
  // A grid of round faces, one of them chosen.
  "emoji-picker": [["box", 14, 8, 122, 64, 8], ["dot", 34, 28, 7, { color: "gold" }], ["dot", 58, 28, 7, { color: "gold", o: 0.7 }], ["dot", 82, 28, 7, { color: "pink" }],
    ["dot", 106, 28, 7, { color: "gold", o: 0.7 }], ["dot", 34, 52, 7, { color: "green", o: 0.7 }], ["dot", 58, 52, 7, { color: "gold", mv: { scale: 1.3 } }], ["dot", 82, 52, 7, { color: "orange", o: 0.7 }], ["dot", 106, 52, 7, { color: "blue", o: 0.7 }]],
  // A number field with "12×3" typed and the "= 36" pill floating over its end.
  "calc-input": [["box", 10, 32, 130, 28, 7], ["ln", 18, 46, 46], ["fill", 92, 16, 40, 16, 8, { color: "blue", mv: { y: -3 } }]],
  // Five swatches in a row, one locked, and the contrast checks under them.
  "palette-builder": [["fill", 12, 10, 24, 40, 5, { color: "purple" }], ["fill", 38, 10, 24, 40, 5, { color: "blue" }], ["fill", 64, 10, 24, 40, 5, { color: "green", mv: { y: -3 } }],
    ["fill", 90, 10, 24, 40, 5, { color: "gold" }], ["fill", 116, 10, 24, 40, 5, { color: "orange" }], ["ln", 14, 62, 50, { o: 0.3 }], ["ln", 70, 62, 40, { o: 0.3 }]],
  // A sheet of cells with a selected range and its fill handle; one cell marked red.
  "bulk-edit-table": [["box", 10, 6, 130, 68, 5], ["path", "M10 23h130M10 40h130M10 57h130M52 6v68M96 6v68", { o: 0.2 }],
    ["fill", 52, 23, 44, 34, 2, { color: "blue", o: 0.25 }], ["fill", 92, 53, 7, 7, 1, { color: "blue", mv: { scale: 1.4 } }], ["fill", 98, 58, 40, 15, 2, { color: "orange", o: 0.35 }]],
};

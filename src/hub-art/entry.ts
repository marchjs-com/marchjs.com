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
  "transfer-list": [["box", 6, 8, 56, 64, 6], ["ln", 14, 20, 34], ["fill", 12, 28, 44, 10, 3, {"o": 0.3}], ["ln", 14, 48, 28], ["ln", 14, 60, 38], ["box", 88, 8, 56, 64, 6], ["ln", 96, 20, 32], ["ln", 96, 32, 38], ["path", "M66 34 L82 34 M77 29 L82 34 L77 39", {"mv": {"x": 3}}], ["path", "M84 50 L68 50 M73 45 L68 50 L73 55", {"o": 0.5}]],
  "cascader": [["box", 6, 6, 138, 16, 4], ["ln", 12, 14, 64], ["path", "M132 12 L136 16 L140 12"], ["box", 6, 28, 44, 46, 4], ["fill", 10, 34, 36, 9, 3, {"o": 0.3}], ["box", 52, 28, 44, 46, 4], ["fill", 56, 46, 36, 9, 3, {"o": 0.3}], ["box", 98, 28, 46, 46, 4, {"mv": {"x": 4}}], ["ln", 104, 38, 30], ["ln", 104, 50, 26], ["ln", 104, 62, 32]],
  "tree-select": [["box", 6, 6, 138, 18, 4], ["fill", 10, 10, 30, 10, 5, {"o": 0.35}], ["fill", 44, 10, 26, 10, 5, {"o": 0.35, "mv": {"scale": 1.1}}], ["ln", 76, 15, 18], ["box", 6, 30, 138, 44, 4], ["box", 12, 36, 7, 7, 2], ["ln", 24, 40, 40], ["fill", 20, 48, 7, 7, 2], ["ln", 32, 52, 34], ["fill", 20, 60, 7, 7, 2, {"o": 0.5}], ["ln", 32, 64, 30]],
  "inline-edit": [["ln", 14, 22, 70], ["path", "M92 16l8 -8 4 4 -8 8 -5 1z", {"mv": {"rotate": -12}}], ["box", 10, 40, 130, 26, 7], ["ln", 18, 53, 60], ["fill", 82, 47, 2, 13, 1, {"mv": {"opacity": 0}}]],
  "shortcut-recorder": [["box", 10, 26, 130, 30, 8, {"o": 0.9}], ["box", 18, 32, 30, 18, 4], ["box", 52, 32, 34, 18, 4], ["box", 90, 32, 20, 18, 4, {"mv": {"y": -3}}], ["ln", 22, 41, 20, {"o": 0.5}], ["ln", 57, 41, 24, {"o": 0.5}], ["ln", 95, 41, 10, {"color": "blue", "o": 0.8}]],
  "char-counter": [["box", 10, 10, 130, 42, 7], ["ln", 18, 22, 90], ["ln", 18, 34, 60], ["ring", 126, 66, 8, {"o": 0.35}], ["path", "M126 58a8 8 0 1 1 -7.6 10.5", {"color": "gold", "w": 2.4, "mv": {"rotate": 40}}], ["ln", 88, 66, 24, {"o": 0.3}]],
  "autosave-indicator": [["box", 10, 22, 130, 50, 7], ["ln", 18, 36, 100], ["ln", 18, 48, 80], ["ln", 18, 60, 60], ["path", "M100 12l3 3 6 -6", {"color": "green", "w": 2, "mv": {"scale": 1.2}}], ["ln", 112, 12, 26, {"o": 0.4}]],
  "field-repeater": [["box", 10, 6, 130, 18, 5], ["ln", 22, 15, 50], ["dot", 128, 15, 3, {"o": 0.5}], ["box", 10, 28, 130, 18, 5], ["ln", 22, 37, 40], ["dot", 128, 37, 3, {"o": 0.5}], ["box", 10, 50, 130, 18, 5, {"dash": true, "mv": {"y": -2}}], ["fill", 16, 54, 34, 10, 5, {"color": "blue", "mv": {"scale": 1.08}}]],
  "hold-button": [["box", 22, 27, 106, 26, 13], ["fill", 22, 27, 64, 26, 13, {"o": 0.35, "mv": {"x": 6}}], ["ln", 48, 40, 54, {"o": 0.6}], ["dot", 112, 40, 4, {"color": "green", "mv": {"scale": 1.4}}]],
  "slide-to-confirm": [["box", 15, 26, 120, 28, 14], ["fill", 15, 26, 50, 28, 14, {"o": 0.25}], ["dot", 51, 40, 11, {"mv": {"x": 70}}], ["ln", 74, 40, 46, {"o": 0.3}], ["path", "M48 36 L52 40 L48 44", {"w": 2}]],
  "popconfirm": [["box", 28, 6, 94, 42, 8, {"mv": {"y": -3}}], ["ln", 38, 18, 64], ["ln", 38, 27, 40, {"o": 0.25}], ["box", 64, 34, 24, 9, 4], ["fill", 92, 34, 24, 9, 4, {"color": "pink"}], ["path", "M70 48 L75 53 L80 48"], ["fill", 62, 58, 26, 16, 5]],
};

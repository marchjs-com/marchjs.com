import type { ArtSet } from "./types.ts";

/** Drawings for the App and assistant section (topics.ts › "/app"). */
export const art: ArtSet = {
  // A page with a dark band sliding down from its top edge, a crossed-out signal dot on it.
  "offline-band": [["box", 14, 6, 122, 68, 6], ["fill", 14, 6, 122, 16, 6, { mv: { y: 3 } }], ["dot", 26, 14, 3, { color: "orange" }], ["ln", 36, 12, 50],
    ["ln", 26, 34, 90, { o: 0.25 }], ["ln", 26, 46, 70, { o: 0.25 }], ["ln", 26, 58, 80, { o: 0.25 }]],
  // A big 404 with a pin floating over a path that runs out.
  "error-page": [["fill", 40, 14, 18, 26, 4, { o: 0.35 }], ["fill", 66, 14, 18, 26, 4, { o: 0.35 }], ["fill", 92, 14, 18, 26, 4, { o: 0.35 }],
    ["path", "M20 66c20-10 40 4 60-4", { o: 0.4, w: 3 }], ["dot", 98, 58, 5, { color: "pink", mv: { y: -4 } }], ["ln", 50, 50, 50]],
  // A floating card in the corner with a progress bar and a Reload button.
  "update-prompt": [["box", 10, 6, 130, 68, 6, { o: 0.4 }], ["box", 52, 30, 84, 40, 6, { mv: { y: -3 } }], ["dot", 64, 42, 4, { color: "purple" }], ["ln", 74, 40, 50],
    ["fill", 62, 52, 64, 5, 2.5, { o: 0.25 }], ["fill", 62, 52, 40, 5, 2.5, { color: "blue", mv: { scale: 1.1 } }], ["fill", 100, 60, 26, 7, 3.5, { color: "blue" }]],
  // Three bars filling up: the last one turns orange past its threshold.
  "usage-meter": [["ln", 16, 14, 50], ["fill", 16, 20, 118, 7, 3.5, { o: 0.2 }], ["fill", 16, 20, 60, 7, 3.5, { color: "green" }],
    ["ln", 16, 38, 40], ["fill", 16, 44, 118, 7, 3.5, { o: 0.2 }], ["fill", 16, 44, 90, 7, 3.5, { color: "blue" }],
    ["ln", 16, 62, 56], ["fill", 16, 68, 118, 7, 3.5, { o: 0.2 }], ["fill", 16, 68, 110, 7, 3.5, { color: "orange", mv: { opacity: 0.5 } }]],
  // Your question at the end, the answer flowing in with a soft caret, a tool card under it.
  "ai-chat": [["fill", 82, 6, 56, 14, 7, { color: "blue", o: 0.5 }], ["ln", 12, 30, 100], ["ln", 12, 40, 80], ["fill", 96, 36, 8, 8, 2, { color: "purple", mv: { opacity: 0.2 } }],
    ["box", 12, 52, 90, 20, 5], ["dot", 22, 62, 3, { color: "green" }], ["ln", 30, 60, 50]],
  // A prompt with two variable chips, two output columns below.
  "prompt-editor": [["box", 10, 6, 130, 28, 5], ["ln", 18, 14, 30], ["fill", 50, 11, 26, 8, 3, { color: "purple", o: 0.6 }], ["ln", 80, 14, 20], ["fill", 18, 22, 22, 8, 3, { color: "purple", o: 0.6, mv: { scale: 1.1 } }],
    ["box", 10, 42, 62, 32, 5], ["box", 78, 42, 62, 32, 5], ["ln", 18, 52, 40], ["ln", 86, 52, 36], ["fill", 100, 60, 20, 6, 3, { color: "green", o: 0.5 }]],
  // A text field with typed words and the faint rest after the caret.
  "ghost-text": [["box", 10, 22, 130, 36, 6], ["ln", 20, 38, 44], ["fill", 66, 32, 2, 12, 1, { mv: { opacity: 0.2 } }], ["ln", 72, 38, 56, { o: 0.25 }], ["fill", 104, 62, 30, 9, 4, { o: 0.3 }]],
  // A card with a risk dot, a small diff and three buttons.
  "action-approval": [["box", 14, 4, 122, 72, 6], ["dot", 26, 16, 4, { color: "orange" }], ["ln", 36, 14, 70], ["fill", 24, 26, 102, 6, 2, { color: "pink", o: 0.35 }],
    ["fill", 24, 34, 102, 6, 2, { color: "green", o: 0.35 }], ["box", 24, 58, 30, 10, 5], ["box", 58, 58, 34, 10, 5], ["fill", 96, 58, 30, 10, 5, { color: "green", mv: { scale: 1.06 } }]],
  // The accessibility mark beside sliders and switches.
  "accessibility-panel": [["ring", 30, 40, 18], ["dot", 30, 30, 3], ["ln", 22, 38, 16], ["path", "M30 41v8M30 49l-5 7M30 49l5 7"],
    ["ln", 62, 20, 60, { o: 0.25 }], ["dot", 96, 20, 4, { color: "blue", mv: { x: 6 } }], ["ln", 62, 40, 60, { o: 0.25 }], ["dot", 80, 40, 4, { color: "blue" }],
    ["fill", 62, 56, 18, 10, 5, { color: "green" }], ["ln", 86, 61, 34]],
  // A button with a unit tile, and the list of units with their conversions.
  "unit-picker": [["box", 28, 6, 94, 18, 9], ["fill", 34, 9, 20, 12, 4, { color: "blue", o: 0.5, mv: { y: -2 } }], ["ln", 60, 15, 40],
    ["box", 28, 30, 94, 46, 6], ["ln", 36, 40, 40], ["fill", 100, 36, 16, 8, 3, { o: 0.3 }], ["ln", 36, 54, 46], ["fill", 100, 50, 16, 8, 3, { color: "blue" }], ["ln", 36, 68, 36]],
};

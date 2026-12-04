import type { ArtSet } from "./types.ts";

// A dark viewfinder with a subject (shared by the camera drawings).
const finder = (extra: ArtSet[string] = []): ArtSet[string] => [["box", 30, 4, 90, 72, 10], ["shape", "M34 70c6-14 16-20 41-20s35 6 41 20z", { o: 0.16 }], ["dot", 75, 34, 10, { o: 0.18 }], ...extra];

/** Drawings for the Capture section (topics.ts › "/capture"). */
export const art: ArtSet = {
  // The camera: the viewfinder, the mode row and the shutter with its ring.
  "camera": finder([["ln", 52, 54, 46, { o: 0.4 }], ["ring", 75, 66, 6], ["dot", 75, 66, 4, { mv: { scale: 0.8 } }], ["fill", 36, 10, 10, 6, 3, { color: "gold" }]]),
  // A tall story frame: the clip ticks on the ring, the filter dots.
  "story-camera": [["box", 52, 2, 46, 76, 9], ["shape", "M56 70c4-10 10-14 19-14s15 4 19 14z", { o: 0.16 }], ["ring", 75, 64, 7, { color: "pink" }], ["dot", 75, 64, 4],
    ["dot", 68, 52, 1.5, { o: 0.5 }], ["dot", 75, 52, 2, { mv: { scale: 1.4 } }], ["dot", 82, 52, 1.5, { o: 0.5 }]],
  // A photo strip sliding out beside the booth.
  "photo-booth": [["box", 14, 12, 70, 54, 8], ["dot", 49, 34, 9, { o: 0.2 }], ["box", 96, 6, 34, 68, 3, { mv: { y: 4 } }], ["fill", 100, 10, 26, 14, 2, { o: 0.3, mv: { y: 4 } }],
    ["fill", 100, 28, 26, 14, 2, { o: 0.45, mv: { y: 4 } }], ["fill", 100, 46, 26, 14, 2, { o: 0.6, mv: { y: 4 } }]],
  // A screen with a window, the camera bubble in the corner and the recording bar.
  "screen-recorder": [["box", 10, 6, 130, 62, 8], ["box", 18, 12, 80, 46, 4], ["ln", 24, 22, 40], ["ln", 24, 30, 56, { o: 0.25 }], ["ring", 120, 46, 11, { color: "orange" }],
    ["fill", 50, 70, 50, 8, 4, { color: "pink" }], ["dot", 56, 74, 2, { mv: { scale: 1.6 } }]],
  // Two monitors (preview green, program red) and the scene strip under them.
  "broadcast-studio": [["box", 8, 6, 64, 38, 5], ["box", 78, 6, 64, 38, 5], ["fill", 78, 6, 64, 38, 5, { color: "pink", o: 0.2 }], ["fill", 8, 6, 64, 38, 5, { color: "green", o: 0.2, mv: { opacity: 0.5 } }],
    ["box", 8, 52, 30, 20, 4], ["box", 44, 52, 30, 20, 4], ["box", 80, 52, 30, 20, 4], ["fill", 116, 56, 26, 12, 6, { mv: { x: -2 } }]],
  // Lines of a script moving up past the reading arrows.
  "teleprompter": [["box", 16, 6, 118, 68, 8], ["ln", 32, 20, 80, { o: 0.2, mv: { y: -6 } }], ["ln", 32, 32, 86, { o: 0.9, mv: { y: -6 } }], ["ln", 32, 44, 70, { o: 0.4, mv: { y: -6 } }],
    ["ln", 32, 56, 60, { o: 0.2, mv: { y: -6 } }], ["path", "M20 30l6 4-6 4", { color: "orange" }], ["path", "M130 30l-6 4 6 4", { color: "orange" }]],
  // The shutter: a ring with a progress arc, the disc turning into a square.
  "capture-button": [["ring", 75, 40, 26], ["path", "M75 14a26 26 0 0 1 24 16", { color: "pink", w: 3 }], ["dot", 75, 40, 19, { mv: { scale: 0.6 } }]],
  // The big countdown number in its tick ring.
  "countdown-overlay": [["ring", 75, 40, 28, { dash: true }], ["path", "M68 26h14l-9 12a8 8 0 1 1-6 14", { w: 3, mv: { scale: 1.15 } }]],
  // The focus square with the sun slider.
  "focus-reticle": finder([["box", 58, 22, 34, 34, 2, { color: "gold", mv: { scale: 0.85 } }], ["path", "M100 18v40", { color: "gold", o: 0.6 }], ["dot", 100, 32, 3, { color: "gold", mv: { y: -6 } }]]),
  // The horizon line turning level.
  "level-indicator": finder([["path", "M40 36h18M92 36h18", { o: 0.7 }], ["path", "M60 40l30-8", { color: "gold", w: 2.4, mv: { rotate: 15 } }]]),
  // The mode labels with the active one in the middle and its dot.
  "mode-dial": [["ln", 14, 38, 24, { o: 0.3 }], ["ln", 50, 38, 50, { mv: { x: -8 } }], ["ln", 112, 38, 24, { o: 0.3 }], ["dot", 75, 50, 2.5, { color: "gold" }]],
  // The rule-of-thirds grid over a picture.
  "viewfinder-grid": finder([["path", "M60 4v72M90 4v72M30 28h90M30 52h90", { o: 0.5, mv: { opacity: 1 } }]]),
  // Zoom pills, the active one wider, and the dial ticks.
  "zoom-control": [["fill", 34, 30, 18, 18, 9, { o: 0.3 }], ["fill", 58, 28, 34, 22, 11, { mv: { scale: 1.08 } }], ["fill", 98, 30, 18, 18, 9, { o: 0.3 }],
    ["path", "M30 62v6M45 64v4M60 62v6M75 64v4M90 62v6M105 64v4M120 62v6", { o: 0.5 }]],
};

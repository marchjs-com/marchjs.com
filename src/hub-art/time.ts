import type { ArtSet } from "./types.ts";

/** Drawings for the Time section (topics.ts › "/time"). */
export const art: ArtSet = {
  // Four flip cards; the seconds card flips on hover.
  "countdown": [["box", 12, 18, 28, 36, 5], ["box", 46, 18, 28, 36, 5], ["box", 80, 18, 28, 36, 5], ["fill", 114, 18, 28, 36, 5, { mv: { scale: 0.92 } }], ["ln", 12, 60, 28, { o: 0.2 }], ["ln", 46, 60, 28, { o: 0.2 }],
    ["ln", 80, 60, 28, { o: 0.2 }], ["ln", 114, 60, 28, { o: 0.2 }]],
  // Big digits over a warning bar that turns from green to orange.
  "stage-timer": [["box", 18, 6, 114, 52, 8], ["fill", 34, 20, 30, 24, 4, { o: 0.3 }], ["dot", 75, 26, 2.5], ["dot", 75, 38, 2.5], ["fill", 86, 20, 30, 24, 4, { o: 0.3 }],
    ["fill", 18, 66, 80, 7, 3.5, { color: "green" }], ["fill", 98, 66, 34, 7, 3.5, { color: "orange", mv: { opacity: 0.4 } }]],
  // A large ring running down, phase chips under it.
  "pomodoro": [["ring", 75, 34, 26, { o: 0.25 }], ["path", "M75 8a26 26 0 1 1-24.7 34", { color: "pink", w: 5, mv: { rotate: 20 } }], ["ln", 62, 32, 26],
    ["fill", 32, 68, 26, 8, 4, { color: "pink" }], ["box", 62, 68, 26, 8, 4], ["box", 92, 68, 26, 8, 4]],
  // A running entry and the week's bars.
  "time-tracker": [["box", 10, 6, 130, 18, 6], ["dot", 22, 15, 4, { color: "green", mv: { scale: 1.4 } }], ["ln", 32, 13, 60], ["ln", 108, 13, 24],
    ["fill", 20, 58, 12, 16, 3, { o: 0.5 }], ["fill", 38, 46, 12, 28, 3, { o: 0.5 }], ["fill", 56, 38, 12, 36, 3], ["fill", 74, 50, 12, 24, 3, { o: 0.5 }], ["fill", 92, 42, 12, 32, 3, { o: 0.5 }], ["fill", 110, 64, 12, 10, 3, { o: 0.3 }]],
  // A day × hour grid with painted free hours.
  "availability-grid": [["box", 14, 6, 122, 68, 6], ["path", "M38 6v68M62 6v68M86 6v68M110 6v68M14 23h122M14 40h122M14 57h122", { o: 0.2 }],
    ["fill", 40, 25, 20, 30, 3, { color: "green", o: 0.7 }], ["fill", 88, 8, 20, 30, 3, { color: "green", o: 0.5 }], ["fill", 64, 42, 20, 13, 3, { color: "green", mv: { opacity: 0.4 } }]],
  // Rows of busy blocks and the free band across them.
  "free-slot-finder": [["dot", 16, 16, 5, { color: "orange" }], ["dot", 16, 36, 5, { color: "blue" }], ["dot", 16, 56, 5, { color: "purple" }],
    ["fill", 28, 12, 30, 8, 3, { o: 0.35 }], ["fill", 100, 12, 36, 8, 3, { o: 0.35 }], ["fill", 30, 32, 22, 8, 3, { o: 0.35 }], ["fill", 104, 32, 30, 8, 3, { o: 0.35 }], ["fill", 28, 52, 26, 8, 3, { o: 0.35 }],
    ["fill", 66, 6, 26, 64, 5, { color: "green", o: 0.3, mv: { x: 4 } }]],
  // Zone rows on one ruler with the cursor line.
  "time-zone-converter": [["box", 10, 6, 130, 18, 5], ["box", 10, 30, 130, 18, 5], ["box", 10, 54, 130, 18, 5], ["ln", 16, 13, 30], ["ln", 16, 37, 30], ["ln", 16, 61, 30],
    ["fill", 86, 2, 3, 74, 1.5, { color: "orange", mv: { x: 12 } }]],
  // Preset chips, weekday dots and the next dates.
  "recurrence-editor": [["fill", 12, 6, 34, 10, 5], ["box", 50, 6, 34, 10, 5], ["box", 88, 6, 34, 10, 5], ["dot", 20, 32, 6, { o: 0.3 }], ["dot", 38, 32, 6], ["dot", 56, 32, 6, { o: 0.3 }], ["dot", 74, 32, 6, { mv: { scale: 1.2 } }], ["dot", 92, 32, 6, { o: 0.3 }],
    ["ln", 14, 50, 100], ["ln", 14, 60, 60, { o: 0.25 }], ["ln", 14, 70, 60, { o: 0.25 }]],
};

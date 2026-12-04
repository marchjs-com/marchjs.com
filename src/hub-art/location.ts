import type { ArtSet } from "./types.ts";

/** Drawings for the Location section (topics.ts › "/location"). */
export const art: ArtSet = {
  // A map: streets and a river under three pins; one drops in on hover.
  "map-view": [["box", 10, 4, 130, 72, 8], ["path", "M10 52c30-6 44 10 70 2s40-22 60-14", { o: 0.35, color: "blue", w: 5 }], ["path", "M40 4v72M10 30h130M96 4l-20 72", { o: 0.18 }],
    ["shape", "M52 20a7 7 0 1 1 14 0c0 6-7 12-7 12s-7-6-7-12z", { color: "orange" }], ["shape", "M98 34a7 7 0 1 1 14 0c0 6-7 12-7 12s-7-6-7-12z", { color: "purple", mv: { y: -5 } }],
    ["dot", 30, 60, 6, { color: "green", o: 0.8 }]],
  // Three chained fields: province, district, neighbourhood; the plate badge on the first.
  "tr-region-picker": [["box", 14, 8, 122, 18, 5], ["fill", 18, 11, 16, 12, 3, { color: "blue" }], ["ln", 40, 15, 40], ["box", 14, 31, 122, 18, 5, { mv: { x: 4 } }], ["ln", 22, 38, 52, { mv: { x: 4 } }],
    ["box", 14, 54, 122, 18, 5, { o: 0.5 }], ["ln", 22, 61, 34, { o: 0.2 }]],
  // A search field and suggestions with the match highlighted.
  "address-autocomplete": [["box", 14, 6, 122, 18, 9], ["ring", 26, 15, 4], ["ln", 36, 13, 50], ["box", 14, 28, 122, 46, 6], ["fill", 18, 32, 114, 12, 3, { o: 0.18, mv: { opacity: 0.4 } }],
    ["fill", 24, 35, 16, 6, 2, { color: "gold" }], ["ln", 44, 35, 60], ["ln", 24, 50, 70, { o: 0.25 }], ["ln", 24, 62, 54, { o: 0.25 }]],
  // A stage and curved rows of seats; two chosen seats light up.
  "seat-picker": [["fill", 45, 4, 60, 8, 4, { o: 0.35 }], ["path", "M20 30q55 18 110 0", { o: 0.3, w: 5 }], ["path", "M16 46q59 20 118 0", { o: 0.3, w: 5 }], ["path", "M12 62q63 22 126 0", { o: 0.3, w: 5 }],
    ["dot", 70, 39, 3.5, { color: "orange" }], ["dot", 80, 39, 3.5, { color: "orange", mv: { scale: 1.4 } }], ["dot", 40, 55, 3.5, { color: "pink", o: 0.6 }]],
};

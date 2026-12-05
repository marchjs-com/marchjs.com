import type { ArtSet } from "./types.ts";

/** Drawings for the Hareketli ikonlar ve görseller section (topics.ts › "/animated"). */
export const art: ArtSet = {
  "morph-icon": [["path", "M40 28 H70 M40 40 H70 M40 52 H70", {"w": 3}], ["path", "M88 30 L112 52 M112 30 L88 52", {"w": 3, "mv": {"rotate": 90}}]],
  "vector-player": [["ring", 60, 36, 22, {"w": 4}], ["path", "M50 37 l7 7 14 -15", {"w": 4, "color": "green", "mv": {"scale": 1.15}}], ["fill", 16, 68, 118, 4, 2, {"o": 0.25}], ["fill", 16, 68, 64, 4, 2]],
  "path-draw": [["path", "M14 56 C 34 10, 54 10, 64 50 S 104 76, 136 22", {"w": 3, "mv": {"opacity": 0.3}}]],
  "shape-morph": [["dot", 52, 40, 24, {"color": "purple", "mv": {"scale": 0.85}}], ["shape", "M100 16 L106 32 L124 34 L110 46 L114 64 L100 54 L86 64 L90 46 L76 34 L94 32 Z", {"mv": {"rotate": 36}}]],
  "sprite-animation": [["box", 14, 22, 34, 34, 4], ["box", 58, 22, 34, 34, 4, {"o": 0.5}], ["box", 102, 22, 34, 34, 4, {"o": 0.25}], ["dot", 31, 39, 8, {"color": "gold", "mv": {"x": 44}}]],
  "cursor-trail": [["dot", 110, 24, 6, {"color": "orange"}], ["dot", 92, 32, 5, {"color": "blue"}], ["dot", 74, 42, 4, {"color": "green"}], ["dot", 56, 50, 3, {"color": "purple", "mv": {"x": 10}}], ["dot", 40, 56, 2]],
  "emoji-burst": [["fill", 50, 52, 50, 16, 8], ["dot", 60, 30, 4, {"color": "pink", "mv": {"y": -8}}], ["dot", 75, 22, 4, {"color": "gold", "mv": {"y": -10}}], ["dot", 90, 30, 4, {"color": "orange", "mv": {"y": -8}}]],
  "theme-switch": [["fill", 46, 28, 58, 26, 13, {"color": "blue"}], ["dot", 59, 41, 10, {"color": "gold", "mv": {"x": 32}}]],
  "image-hotspots": [["box", 10, 8, 130, 64, 8], ["dot", 46, 30, 6, {"color": "orange", "mv": {"scale": 1.3}}], ["dot", 100, 50, 6, {"color": "orange"}], ["fill", 60, 24, 40, 12, 6, {"o": 0.5}]],
};

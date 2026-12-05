import type { ArtSet } from "./types.ts";

/** Drawings for the Aygıt ve uygulama section (topics.ts › "/device"). */
export const art: ArtSet = {
  "device-status": [["box", 18, 26, 114, 28, 14], ["fill", 30, 42, 4, 6, 1], ["fill", 36, 38, 4, 10, 1], ["fill", 42, 34, 4, 14, 1, {"mv": {"opacity": 0.3}}], ["ln", 52, 38, 20], ["box", 92, 34, 28, 14, 3], ["fill", 94, 36, 18, 10, 2, {"color": "green", "mv": {"x": -4}}]],
  "spirit-level": [["ring", 75, 40, 30], ["ring", 75, 40, 14, {"o": 0.4}], ["dot", 68, 36, 7, {"color": "green", "mv": {"x": 7, "y": 4}}]],
  "device-compass": [["ring", 75, 40, 30], ["path", "M75 14 L80 40 L75 66 L70 40 Z", {"mv": {"rotate": 40}}], ["dot", 75, 40, 3, {"color": "orange"}]],
  "wake-lock-toggle": [["fill", 40, 30, 40, 20, 10], ["dot", 70, 40, 7, {"color": "gold", "mv": {"x": -20}}], ["ln", 90, 37, 40]],
  "fullscreen-button": [["box", 30, 14, 90, 52, 6, {"mv": {"scale": 1.12}}], ["path", "M38 30 V22 H46 M104 22 H112 V30 M112 50 V58 H104 M46 58 H38 V50"]],
  "pip-button": [["box", 14, 10, 122, 60, 6], ["fill", 84, 42, 44, 22, 4, {"mv": {"x": -6, "y": -4}}]],
  "install-prompt": [["box", 18, 12, 114, 56, 10], ["fill", 28, 22, 20, 20, 5, {"color": "green"}], ["ln", 56, 26, 50], ["ln", 56, 36, 36, {"o": 0.3}], ["fill", 88, 50, 34, 12, 6, {"mv": {"scale": 1.08}}]],
};

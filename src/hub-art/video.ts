import type { ArtSet } from "./types.ts";

// A frame of video: the picture, the bar with a played part and a knob (shared by the player drawings).
const frame = (extra: ArtSet[string] = []): ArtSet[string] => [["box", 10, 8, 130, 64, 8], ["shape", "M14 58l28-22 20 14 16-10 30 18z", { o: 0.16 }],
  ["fill", 18, 62, 114, 3, 1.5, { o: 0.2 }], ["fill", 18, 62, 50, 3, 1.5], ["dot", 68, 63.5, 3.5, { mv: { x: 16 } }], ...extra];

/** Drawings for the Video section (topics.ts › "/video"). */
export const art: ArtSet = {
  // The streaming player: a top bar with back and the episode, the Skip intro pill, Up next in the corner.
  "stream-player": frame([["dot", 20, 18, 3.5], ["ln", 28, 15.5, 36, { o: 0.6 }], ["fill", 96, 44, 36, 10, 5, { color: "orange", mv: { x: -4 } }], ["ln", 100, 47.5, 22, { o: 0.9 }]]),
  // The watch page: the player, a chapters column beside it and the comments under it.
  "theater-player": [["box", 8, 8, 92, 50, 6], ["shape", "M12 52l20-16 14 10 12-7 22 13z", { o: 0.16 }], ["fill", 104, 8, 38, 8, 3, { o: 0.3 }], ["fill", 104, 20, 38, 8, 3],
    ["fill", 104, 32, 38, 8, 3, { o: 0.3 }], ["dot", 14, 68, 4, { color: "pink" }], ["ln", 22, 65.5, 46, { o: 0.5 }], ["dot", 76, 68, 4, { color: "blue", mv: { x: 8 } }]],
  // The lesson player: the video, the lessons with ticks and a filling course bar.
  "course-player": [["box", 8, 8, 86, 50, 6], ["shape", "M12 52l20-16 14 10 12-7 22 13z", { o: 0.16 }], ["path", "M102 14l3 3 6-6", { color: "green" }], ["ln", 114, 11.5, 26],
    ["path", "M102 28l3 3 6-6", { color: "green" }], ["ln", 114, 25.5, 22], ["ring", 106, 42, 4], ["ln", 114, 39.5, 24], ["fill", 8, 66, 134, 4, 2, { o: 0.2 }], ["fill", 8, 66, 70, 4, 2, { mv: { x: 0, scale: 1.1 } }]],
  // The live player: the LIVE pill pulsing, a viewer count, the chat bubbles beside it.
  "live-player": [["box", 8, 8, 92, 64, 6], ["fill", 14, 14, 26, 10, 5, { color: "pink" }], ["dot", 19, 19, 2, { mv: { scale: 1.6 } }], ["ln", 46, 16.5, 20, { o: 0.5 }],
    ["fill", 106, 12, 34, 10, 5, { o: 0.25 }], ["fill", 110, 28, 30, 10, 5, { o: 0.4, mv: { y: -4 } }], ["fill", 106, 44, 34, 10, 5, { o: 0.25, mv: { y: -4 } }], ["box", 106, 60, 34, 12, 6]],
  // A phone-tall reel: the picture, side actions and the caption lines.
  "reels-feed": [["box", 50, 4, 50, 72, 8], ["shape", "M54 60l14-12 10 8 8-6 10 10z", { o: 0.16 }], ["dot", 92, 30, 4, { color: "pink", mv: { scale: 1.3 } }], ["dot", 92, 42, 4, { o: 0.5 }], ["dot", 92, 54, 4, { o: 0.5 }],
    ["ln", 56, 62, 26, { o: 0.6 }], ["ln", 56, 68, 18]],
  // Two videos with a divider between them.
  "compare-video": [["box", 10, 8, 130, 64, 8], ["shape", "M14 64l30-24 22 16 16-10 26 18z", { o: 0.18 }], ["fill", 75, 10, 63, 60, 6, { o: 0.22, color: "blue" }],
    ["fill", 74, 8, 2, 64, 1, { mv: { x: -14 } }], ["dot", 75, 40, 7, { mv: { x: -14 } }]],
  // A sphere of meridians with a compass needle.
  "video-360": [["ring", 75, 40, 30], ["path", "M45 40h60", { o: 0.5 }], ["path", "M75 10c-14 10-14 50 0 60M75 10c14 10 14 50 0 60", { o: 0.5, mv: { rotate: 20 } }], ["path", "M120 14l6 10-6-3-6 3z", { color: "orange", mv: { rotate: 40 } }]],
  // The Skip intro pill filling as the range runs out.
  "skip-button": frame([["box", 82, 40, 50, 14, 7], ["fill", 82, 40, 30, 14, 7, { o: 0.3, mv: { x: 0, scale: 1.05 } }], ["ln", 88, 44.5, 30, { o: 0.9 }], ["path", "M124 43l4 4-4 4", {}]]),
  // The next-episode card with a countdown bar.
  "up-next": frame([["box", 70, 16, 64, 36, 6], ["fill", 74, 20, 22, 14, 3, { o: 0.35 }], ["ln", 100, 22, 28, { o: 0.6 }], ["fill", 100, 30, 24, 7, 3.5], ["fill", 72, 48, 60, 2, 1, { mv: { x: -20 } }]]),
  // The question over a dimmed picture, two buttons.
  "still-watching": [["fill", 10, 8, 130, 64, 8, { o: 0.15 }], ["ln", 40, 24, 70, { o: 0.6 }], ["fill", 40, 38, 32, 12, 6, { mv: { scale: 1.06 } }], ["box", 78, 38, 32, 12, 6]],
  // Resume or start over over the poster, a watched bar.
  "resume-prompt": [["fill", 10, 8, 130, 64, 8, { o: 0.15 }], ["ln", 36, 18, 52, { o: 0.6 }], ["fill", 36, 28, 78, 3, 1.5, { o: 0.25 }], ["fill", 36, 28, 46, 3, 1.5],
    ["fill", 36, 40, 44, 12, 6, { mv: { scale: 1.06 } }], ["box", 86, 40, 28, 12, 6]],
  // Liquid blobs merging in the middle of a dimmed picture.
  "buffering-veil": [["fill", 10, 8, 130, 64, 8, { o: 0.12 }], ["dot", 75, 40, 9, { mv: { scale: 0.8 } }], ["dot", 60, 34, 6, { color: "orange", mv: { x: 10, y: 4 } }],
    ["dot", 90, 46, 6, { color: "blue", mv: { x: -10, y: -4 } }], ["dot", 86, 28, 4, { color: "pink", mv: { x: -8, y: 8 } }]],
  // A season picker and episode rows with thumbnails and a watched line.
  "episode-list": [["box", 10, 6, 46, 12, 6], ["fill", 10, 24, 34, 18, 4, { o: 0.3 }], ["ln", 50, 26, 50, { o: 0.6 }], ["ln", 50, 34, 70], ["fill", 10, 40, 34, 2, 1],
    ["fill", 10, 50, 34, 18, 4, { o: 0.3, mv: { x: 4 } }], ["ln", 50, 52, 44, { o: 0.6, mv: { x: 4 } }], ["ln", 50, 60, 62, { mv: { x: 4 } }]],
  // Two columns of radio rows and a caption sample.
  "track-panel": [["ln", 12, 8, 30, { o: 0.6 }], ["ring", 16, 22, 3.5], ["dot", 16, 22, 1.8, { mv: { y: 12 } }], ["ln", 24, 19.5, 30], ["ring", 16, 34, 3.5], ["ln", 24, 31.5, 26],
    ["ln", 80, 8, 30, { o: 0.6 }], ["ring", 84, 22, 3.5], ["ln", 92, 19.5, 30], ["ring", 84, 34, 3.5], ["dot", 84, 34, 1.8], ["ln", 92, 31.5, 22], ["fill", 12, 50, 126, 22, 6, { o: 0.2 }], ["fill", 46, 62, 58, 6, 3]],
  // A gear with a menu of qualities.
  "quality-menu": [["ring", 30, 40, 12, { mv: { rotate: 60 } }], ["dot", 30, 40, 4], ["box", 54, 14, 84, 52, 6], ["ln", 62, 22, 40], ["fill", 106, 20, 18, 8, 3, { color: "orange" }], ["ln", 62, 36, 34, { o: 0.6 }], ["ln", 62, 50, 30, { o: 0.6 }], ["fill", 58, 32, 76, 12, 4, { o: 0.15, mv: { y: 14 } }]],
  // A screen with the cast waves.
  "cast-button": [["path", "M30 22h80a6 6 0 0 1 6 6v32a6 6 0 0 1-6 6H70"], ["path", "M30 46a20 20 0 0 1 20 20", { mv: { opacity: 0.4 } }], ["path", "M30 54a12 12 0 0 1 12 12"], ["dot", 32, 64, 3]],
  // Age badges in their tones.
  "age-badge": [["box", 14, 30, 24, 18, 4, { color: "green" }], ["ln", 19, 36.5, 14], ["box", 44, 30, 24, 18, 4, { color: "blue" }], ["ln", 49, 36.5, 14], ["fill", 74, 30, 28, 18, 4, { color: "gold", mv: { y: -4 } }], ["box", 108, 30, 28, 18, 4, { color: "pink" }], ["ln", 113, 36.5, 18]],
  // The hero: a wide picture, the title, synopsis lines and two buttons.
  "billboard": [["fill", 6, 6, 138, 68, 8, { o: 0.15 }], ["ln", 14, 22, 54, { o: 0.9, w: 3 }], ["ln", 14, 32, 70, { o: 0.4 }], ["ln", 14, 39, 60, { o: 0.4 }], ["fill", 14, 50, 30, 12, 6, { mv: { scale: 1.06 } }], ["box", 48, 50, 38, 12, 6]],
  // A card growing with its action row.
  "title-card": [["fill", 18, 16, 50, 30, 5, { o: 0.25 }], ["box", 76, 8, 64, 62, 7, { mv: { scale: 1.05 } }], ["fill", 76, 8, 64, 34, 7, { o: 0.3, mv: { scale: 1.05 } }], ["dot", 86, 52, 4.5], ["ring", 98, 52, 4.5], ["ring", 110, 52, 4.5], ["ln", 82, 62, 40, { o: 0.5 }]],
  // A heading and a row of cards with arrows.
  "title-row": [["ln", 10, 8, 50, { o: 0.7 }], ["fill", 10, 22, 38, 40, 5, { o: 0.3, mv: { x: -12 } }], ["fill", 52, 22, 38, 40, 5, { o: 0.3, mv: { x: -12 } }], ["fill", 94, 22, 38, 40, 5, { o: 0.3, mv: { x: -12 } }], ["path", "M140 36l5 6-5 6"], ["fill", 112, 8, 10, 2, 1], ["fill", 124, 8, 10, 2, 1, { o: 0.3 }]],
  // A dialog growing out of a small card.
  "title-detail": [["fill", 10, 46, 30, 18, 4, { o: 0.3 }], ["box", 46, 6, 96, 68, 8, { mv: { scale: 1.04 } }], ["fill", 46, 6, 96, 30, 8, { o: 0.3 }], ["ln", 52, 42, 40, { o: 0.8 }], ["ln", 52, 50, 70, { o: 0.4 }], ["fill", 52, 58, 24, 9, 4.5]],
  // Four avatars, one with a lock, one with a kids ring.
  "profile-picker": [["ln", 50, 8, 50, { o: 0.7 }], ["fill", 14, 26, 26, 26, 8, { color: "orange" }], ["fill", 46, 26, 26, 26, 8, { color: "blue", mv: { y: -4 } }], ["fill", 78, 26, 26, 26, 8, { color: "green" }],
    ["ring", 123, 39, 15, { color: "pink" }], ["fill", 110, 26, 26, 26, 8, { color: "pink" }], ["ln", 18, 60, 18], ["ln", 50, 60, 18], ["ln", 82, 60, 18], ["ln", 114, 60, 18]],
  // A search box over a grid of result cards sliding into place.
  "title-search": [["box", 10, 6, 130, 14, 7], ["ring", 20, 13, 3.5], ["ln", 28, 10.5, 30, { o: 0.6 }], ["fill", 10, 28, 40, 22, 4, { o: 0.3 }], ["fill", 55, 28, 40, 22, 4, { o: 0.3, mv: { x: -45 } }],
    ["fill", 100, 28, 40, 22, 4, { o: 0.3 }], ["fill", 10, 56, 40, 18, 4, { o: 0.2 }], ["fill", 55, 56, 40, 18, 4, { o: 0.2, mv: { y: -28 } }]],
  // The pro editor: a source and a program monitor over a timeline with clips, a speed badge and a grade dot.
  "pro-video-editor": [["box", 8, 6, 64, 36, 5], ["box", 78, 6, 64, 36, 5], ["shape", "M82 38l14-12 10 8 8-6 24 10z", { o: 0.16 }], ["fill", 12, 30, 20, 3, 1.5, { color: "orange" }],
    ["fill", 8, 50, 50, 9, 3, { o: 0.35 }], ["fill", 60, 50, 40, 9, 3, { color: "blue", o: 0.5 }], ["fill", 102, 50, 40, 9, 3, { o: 0.35 }], ["dot", 96, 54.5, 2, { color: "pink" }],
    ["fill", 8, 64, 92, 7, 3, { o: 0.2 }], ["fill", 80, 46, 1.5, 28, 1, { color: "orange", mv: { x: 18 } }]],
  // Bins: a folder tree beside a grid of clip cards, one of them lifting off.
  "media-bins": [["path", "M10 14h10l3 3h12v10H10z", { color: "orange" }], ["ln", 16, 34, 22, { o: 0.6 }], ["ln", 16, 44, 18, { o: 0.6 }], ["ln", 16, 54, 24, { o: 0.4 }],
    ["fill", 52, 10, 26, 18, 3, { o: 0.35 }], ["fill", 82, 10, 26, 18, 3, { o: 0.35 }], ["fill", 112, 10, 26, 18, 3, { color: "blue", o: 0.5, mv: { y: -4 } }],
    ["fill", 52, 36, 26, 18, 3, { o: 0.35 }], ["fill", 82, 36, 26, 18, 3, { o: 0.35 }], ["box", 112, 36, 26, 18, 3], ["ln", 52, 62, 86, { o: 0.4 }]],
  // A monitor with in / out marks on its bar and the timecode above.
  "video-monitor": frame([["ln", 16, 16, 40, { o: 0.7 }], ["fill", 44, 58, 3, 10, 1, { color: "orange" }], ["fill", 96, 58, 3, 10, 1, { color: "orange" }], ["fill", 46, 61, 50, 4, 2, { color: "orange", o: 0.3 }]]),
  // Two frames side by side with the cut between them rolling.
  "trim-monitor": [["box", 8, 10, 62, 40, 5], ["box", 80, 10, 62, 40, 5, { color: "blue" }], ["shape", "M12 46l16-12 10 8 8-5 20 9z", { o: 0.16 }],
    ["fill", 74, 6, 2, 50, 1, { color: "orange", mv: { x: 4 } }], ["ln", 20, 58, 30, { o: 0.6 }], ["ln", 92, 58, 30, { o: 0.6 }], ["fill", 50, 66, 50, 8, 4, { o: 0.25 }]],
  // A speed curve that dips into slow motion and comes back, a pill on the slow part.
  "time-remap-editor": [["box", 8, 8, 134, 60, 6], ["path", "M12 26h34c10 0 10 24 20 24h18c10 0 10-24 20-24h34", { color: "orange" }], ["path", "M12 26h126", { o: 0.2 }],
    ["fill", 64, 44, 24, 10, 5, { o: 0.3, mv: { y: -6 } }], ["dot", 46, 26, 3, { mv: { x: 4 } }], ["dot", 104, 26, 3]],
};

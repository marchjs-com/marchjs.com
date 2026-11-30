import type { ArtSet } from "./types.ts";

/** Drawings for the Charts section (topics.ts › "/charts"). */
export const art: ArtSet = {
  // A stat: label, value, change pill and a trend line.
  stat: [["box", 14, 10, 122, 60, 10], ["ln", 24, 19, 30], ["fill", 24, 31, 40, 13, 4, { o: 0.85 }], ["fill", 24, 52, 26, 10, 5, { o: 0.3, color: "green" }], ["path", "M76 54l10-8 9 4 10-14 9 6 10-12", { w: 2 }], ["dot", 124, 30, 3.5, { mv: { scale: 1.2 } }]],
  // Two series, one with an area; a focused point.
  "line-chart": [["path", "M14 10v58h124", { o: 0.35 }], ["shape", "M14 56l22-14 20 8 24-22 22 10 28-18v48H14z", { o: 0.15 }], ["path", "M14 56l22-14 20 8 24-22 22 10 28-18", { w: 2 }], ["path", "M14 62l22-4 20-6 24 4 22-10 28 2", { w: 2, color: "orange" }], ["dot", 80, 28, 4, { mv: { scale: 1.2 } }]],
  // Grouped bars; the second series fades back.
  "bar-chart": [["path", "M12 68h126", { o: 0.35 }], ["fill", 20, 38, 10, 30, 2], ["fill", 32, 48, 10, 20, 2, { color: "orange", mv: { opacity: 0.3 } }], ["fill", 52, 26, 10, 42, 2], ["fill", 64, 40, 10, 28, 2, { color: "orange", mv: { opacity: 0.3 } }], ["fill", 84, 44, 10, 24, 2], ["fill", 96, 30, 10, 38, 2, { color: "orange", mv: { opacity: 0.3 } }], ["fill", 116, 14, 10, 54, 2], ["fill", 128, 34, 10, 34, 2, { color: "orange", mv: { opacity: 0.3 } }]],
  // A donut with the total in the middle and a legend; one slice steps out.
  "pie-chart": [["path", "M55 14.5A26 26 0 0 1 67.1 59.6", { w: 8, mv: { x: 4, y: -1 } }], ["path", "M58.5 64.6A26 26 0 0 1 27.7 53.4", { w: 8, color: "orange" }], ["path", "M24.3 44.1A26 26 0 0 1 45 14.5", { w: 8, color: "blue" }], ["ln", 40, 37.5, 20, { o: 0.7 }], ["dot", 98, 26, 3], ["ln", 106, 23.5, 28], ["dot", 98, 40, 3, { color: "orange" }], ["ln", 106, 37.5, 22], ["dot", 98, 54, 3, { color: "blue" }], ["ln", 106, 51.5, 26]],
  // Ranked horizontal bars; the middle bar grows.
  "bar-list": [["fill", 14, 14, 122, 10, 5, { o: 0.15 }], ["fill", 14, 14, 104, 10, 5], ["fill", 14, 34, 122, 10, 5, { o: 0.15 }], ["fill", 14, 34, 52, 10, 5], ["fill", 14, 34, 52, 10, 5, { mv: { x: 30 } }], ["fill", 14, 54, 122, 10, 5, { o: 0.15 }], ["fill", 14, 54, 36, 10, 5]],
  // A score ring filling up, with the number in the middle.
  "progress-ring": [["ring", 75, 40, 26, { o: 0.2, w: 8 }], ["path", "M75 14A26 26 0 1 1 52.5 53", { w: 8, mv: { opacity: 0.6 } }], ["ln", 66, 40, 18, { o: 0.8 }]],
  // Three rows, each with a small trend line and its last point.
  sparkline: [["ln", 14, 18, 22], ["path", "M50 22l12-6 10 3 12-8 12 5 14-6", { w: 2 }], ["dot", 110, 10, 3, { mv: { scale: 1.3 } }], ["ln", 14, 40, 26], ["path", "M50 42l12 2 10-8 12 4 12-10 14 3", { w: 2, color: "orange" }], ["ln", 14, 62, 18], ["path", "M50 60l12-3 10 5 12-2 12-6 14-2", { w: 2, color: "blue" }], ["ln", 124, 18, 12, { o: 0.6 }], ["ln", 124, 40, 12, { o: 0.6 }], ["ln", 124, 62, 12, { o: 0.6 }]],
  // Day × hour cells in tones of the accent; the hottest cell pops.
  heatmap: [["shape", "M10 10h16v13h-16zM29 10h16v13h-16zM105 10h16v13h-16zM124 10h16v13h-16zM10 26h16v13h-16zM124 26h16v13h-16zM105 42h16v13h-16zM124 42h16v13h-16zM10 58h16v13h-16zM29 58h16v13h-16zM86 58h16v13h-16zM105 58h16v13h-16z", { o: 0.15 }], ["shape", "M48 10h16v13h-16zM86 10h16v13h-16zM29 26h16v13h-16zM105 26h16v13h-16zM10 42h16v13h-16zM29 42h16v13h-16zM86 42h16v13h-16zM48 58h16v13h-16zM67 58h16v13h-16zM124 58h16v13h-16z", { o: 0.4 }], ["shape", "M67 10h16v13h-16zM48 26h16v13h-16zM86 26h16v13h-16zM48 42h16v13h-16zM67 42h16v13h-16z", { o: 0.7 }], ["fill", 67, 26, 16, 13, 0, { mv: { scale: 1.2 } }]],
  // A dial: the scale arc, a red zone, the needle swinging up.
  gauge: [["path", "M43 62A36 36 0 1 1 107 62", { o: 0.3, w: 6 }], ["path", "M100 20A36 36 0 0 1 107 62", { w: 6, color: "orange" }], ["path", "M75 44L52 26", { w: 3, mv: { rotate: 60 } }], ["dot", 75, 44, 5]],
  // Four drums in a frame; the last one (the fraction) red, rolling.
  odometer: [["box", 22, 22, 106, 34, 6], ["fill", 30, 28, 18, 22, 3, { o: 0.8 }], ["fill", 52, 28, 18, 22, 3, { o: 0.8 }], ["fill", 74, 28, 18, 22, 3, { o: 0.8 }], ["fill", 100, 28, 18, 22, 3, { color: "orange", mv: { y: -4 } }]],
  // Two LED bars, green to red; a peak light high on the left one.
  "level-meter": [["fill", 52, 50, 16, 16, 2, { o: 0.9 }], ["fill", 52, 32, 16, 16, 2, { o: 0.6 }], ["fill", 52, 14, 16, 16, 2, { color: "orange", mv: { opacity: 0.2 } }], ["fill", 82, 50, 16, 16, 2, { o: 0.9 }], ["fill", 82, 32, 16, 16, 2, { o: 0.25 }], ["fill", 82, 14, 16, 16, 2, { o: 0.15 }]],
  // A graticule and a glowing wave.
  oscilloscope: [["box", 14, 10, 122, 60, 6], ["path", "M14 40h122M75 10v60", { o: 0.25 }], ["path", "M18 40c10-24 18-24 28 0s18 24 28 0 18-24 28 0 18 24 30 0", { w: 2.5, mv: { x: 4 } }]],
  // Spectrum bars, tall in the bass, with falling caps.
  spectrum: [["path", "M12 68h126", { o: 0.35 }], ["fill", 18, 30, 10, 38, 2], ["fill", 32, 20, 10, 48, 2, { mv: { scale: 0.8 } }], ["fill", 46, 36, 10, 32, 2], ["fill", 60, 44, 10, 24, 2], ["fill", 74, 38, 10, 30, 2, { color: "orange" }], ["fill", 88, 50, 10, 18, 2], ["fill", 102, 54, 10, 14, 2], ["fill", 116, 58, 10, 10, 2], ["fill", 32, 14, 10, 3, 1, { o: 0.6 }]],
  // Mirrored bars of a voice message; the played part in the accent, the playhead moving on.
  waveform: [["shape", "M14 34h4v12h-4zM22 28h4v24h-4zM30 22h4v36h-4zM38 30h4v20h-4zM46 24h4v32h-4zM54 32h4v16h-4z"], ["shape", "M62 26h4v28h-4zM70 20h4v40h-4zM78 30h4v20h-4zM86 34h4v12h-4zM94 26h4v28h-4zM102 32h4v16h-4zM110 28h4v24h-4zM118 34h4v12h-4zM126 36h4v8h-4z", { o: 0.3 }], ["path", "M60 14v52", { w: 2, color: "orange", mv: { x: 10 } }]],
  // An avatar whose ring breathes with the voice.
  "audio-reactive": [["ring", 75, 40, 28, { w: 4, mv: { scale: 1.12, opacity: 0.5 } }], ["dot", 75, 40, 20, { o: 0.5 }], ["ln", 108, 32, 26], ["ln", 108, 46, 18]],
  // A clock face: twelve marks, the hands moving on.
  "analog-clock": [["ring", 75, 40, 30, { w: 3 }], ["path", "M75 14v5M75 61v5M49 40h5M96 40h5", { o: 0.5 }], ["path", "M75 40l0-18", { w: 3 }], ["path", "M75 40l14 8", { w: 2.5, mv: { rotate: 30 } }], ["dot", 75, 40, 3]],
  // A stopwatch with its crown and a small sub-dial.
  stopwatch: [["ring", 75, 44, 26, { w: 3 }], ["fill", 70, 10, 10, 6, 2], ["ring", 75, 54, 7, { o: 0.4 }], ["path", "M75 44l12-14", { w: 2.5, color: "orange", mv: { rotate: 40 } }], ["dot", 75, 44, 3]],
  // A compass rose turning to a new heading.
  compass: [["ring", 75, 40, 28, { w: 3 }], ["shape", "M75 16l5 24h-10z", { color: "orange", mv: { rotate: 35 } }], ["shape", "M75 64l-5-24h10z", { o: 0.4, mv: { rotate: 35 } }], ["dot", 75, 40, 3]],
  // Three hands on one altitude dial and the pressure window.
  altimeter: [["ring", 75, 40, 28, { w: 3 }], ["path", "M75 40l0-24", { w: 1.5 }], ["path", "M75 40l12-10", { w: 3, mv: { rotate: 20 } }], ["fill", 88, 36, 12, 8, 1, { o: 0.4 }], ["dot", 75, 40, 3]],
  // The horizon card tilting: sky above, ground below, the aircraft symbol fixed.
  "attitude-indicator": [["ring", 75, 40, 28, { w: 3 }], ["shape", "M49 44l52-8v20a26 26 0 0 1-52 0z", { o: 0.35, mv: { rotate: -8 } }], ["path", "M61 40h10m8 0h10", { w: 3, color: "orange" }], ["dot", 75, 40, 2.5]],
  // A glass column with its bulb, the liquid rising.
  thermometer: [["path", "M75 12v42", { w: 12, o: 0.2 }], ["path", "M75 54v-26", { w: 7, color: "orange", mv: { y: -6 } }], ["dot", 75, 60, 9, { color: "orange" }], ["ln", 90, 20, 14], ["ln", 90, 34, 10], ["ln", 90, 48, 14]],
  // A battery filling up, the tip on its side.
  "battery-gauge": [["box", 38, 24, 70, 32, 6], ["fill", 109, 34, 5, 12, 2], ["fill", 43, 29, 44, 22, 3, { mv: { x: 6 } }]],
  // LED dots spelling a word on a dark board.
  "dot-matrix": [["fill", 18, 18, 114, 44, 6, { o: 0.15 }], ["shape", "M28 28h4v4h-4zM28 36h4v4h-4zM28 44h4v4h-4zM36 28h4v4h-4zM44 36h4v4h-4zM56 28h4v4h-4zM56 44h4v4h-4zM64 36h4v4h-4zM76 28h4v4h-4zM84 28h4v4h-4zM92 36h4v4h-4zM104 44h4v4h-4zM112 28h4v4h-4z", { color: "orange", mv: { x: -4 } }]],
  // Split-flap cells, one turning to a new letter.
  "split-flap": [["fill", 24, 22, 22, 36, 3, { o: 0.7 }], ["fill", 50, 22, 22, 36, 3, { o: 0.7 }], ["fill", 76, 22, 22, 36, 3, { o: 0.7, mv: { scale: 0.92 } }], ["fill", 102, 22, 22, 36, 3, { o: 0.7 }], ["path", "M24 40h100", { o: 0.6 }]],
  // Flip-clock cards: hours and minutes, the separator blinking.
  "flip-clock": [["fill", 22, 20, 46, 40, 5, { o: 0.75 }], ["fill", 82, 20, 46, 40, 5, { o: 0.75, mv: { scale: 0.94 } }], ["dot", 75, 32, 2.5, { mv: { opacity: 0.2 } }], ["dot", 75, 48, 2.5, { mv: { opacity: 0.2 } }], ["path", "M22 40h106", { o: 0.5 }]],
  // Two VU meters on one panel, the needles swinging together.
  "stereo-vu": [["box", 12, 14, 126, 52, 6], ["path", "M24 52a22 22 0 0 1 42 0M84 52a22 22 0 0 1 42 0", { w: 2, o: 0.5 }], ["path", "M45 56l-8-22", { w: 2, mv: { rotate: 25 } }], ["path", "M105 56l-6-22", { w: 2, mv: { rotate: 30 } }]],
  // A loudness line around its target line.
  "loudness-graph": [["path", "M12 32h126", { o: 0.4, color: "orange" }], ["path", "M12 46l14-8 12 4 14-14 12 6 14-4 12 10 14-12 12 4 14-2", { w: 2 }], ["path", "M12 64h126", { o: 0.25 }], ["dot", 124, 30, 3, { mv: { scale: 1.3 } }]],
  // Layers flowing around a centre line; one layer swells.
  "stream-graph": [["shape", "M10 40C30 30 45 24 62 30s30 8 46-2 22-8 32-6v14C120 38 108 44 92 46s-34-4-48 0-20 10-34 8z", { o: 0.85 }], ["shape", "M10 48c14 2 22-6 34-8s30 6 48 2 28-8 48-6v12c-16 2-26 10-44 10s-30-10-48-6-24 8-38 6z", { color: "orange", o: 0.85, mv: { scale: 1.04 } }], ["shape", "M10 34c18-6 30-16 48-12s30 8 46 0 24-6 36-4v8c-14-2-22 4-40 8s-30-2-48-6-30 8-42 10z", { color: "blue", o: 0.7 }]],
  // Bubbles of three groups and a trend line.
  "scatter-chart": [["path", "M12 10v58h126", { o: 0.35 }], ["path", "M18 62L134 18", { dash: true, o: 0.6 }], ["dot", 30, 54, 4], ["dot", 46, 46, 7, { color: "orange", o: 0.8 }], ["dot", 62, 50, 3], ["dot", 76, 36, 9, { color: "blue", o: 0.7, mv: { scale: 1.2 } }], ["dot", 96, 30, 5, { color: "orange", o: 0.8 }], ["dot", 112, 24, 6], ["dot", 124, 32, 3, { color: "blue", o: 0.7 }]],
  // Bins touching each other and a bell curve over them.
  histogram: [["path", "M10 68h130", { o: 0.35 }], ["fill", 18, 58, 14, 10, 1, { o: 0.6 }], ["fill", 33, 44, 14, 24, 1, { o: 0.6 }], ["fill", 48, 26, 14, 42, 1, { o: 0.6 }], ["fill", 63, 16, 14, 52, 1, { o: 0.6, mv: { y: -3 } }], ["fill", 78, 24, 14, 44, 1, { o: 0.6 }], ["fill", 93, 40, 14, 28, 1, { o: 0.6 }], ["fill", 108, 54, 14, 14, 1, { o: 0.6 }], ["path", "M14 66C40 64 52 12 70 12s32 52 58 54", { w: 2, color: "orange" }]],
  // Three boxes with whiskers, medians and an outlier.
  "box-plot": [["path", "M10 68h130", { o: 0.35 }], ["path", "M35 14v12M35 50v12M75 22v8M75 56v8M115 10v14M115 44v14", { o: 0.6 }], ["box", 25, 26, 20, 24, 3], ["path", "M25 38h20", { w: 2.4 }], ["box", 65, 30, 20, 26, 3, { mv: { scale: 1.08 } }], ["path", "M65 46h20", { w: 2.4 }], ["box", 105, 24, 20, 20, 3], ["path", "M105 32h20", { w: 2.4 }], ["dot", 75, 12, 2.5, { color: "orange" }]],
  // A funnel of four stages narrowing down.
  "funnel-chart": [["shape", "M14 10h122l-10 14H24z"], ["shape", "M26 27h98l-10 14H36z", { o: 0.8 }], ["shape", "M38 44h74l-10 13H48z", { o: 0.6, mv: { x: 2 } }], ["shape", "M50 60h50l-8 10H58z", { o: 0.45, color: "orange" }]],
  // Steps up and down from a start to a total, with connectors.
  "waterfall-chart": [["path", "M10 68h130", { o: 0.35 }], ["fill", 14, 30, 16, 38, 2, { o: 0.5 }], ["fill", 36, 18, 16, 12, 2, { color: "green" }], ["fill", 58, 18, 16, 20, 2, { color: "pink", mv: { y: 3 } }], ["fill", 80, 26, 16, 12, 2, { color: "green" }], ["fill", 102, 26, 16, 10, 2, { color: "pink" }], ["fill", 124, 36, 16, 32, 2, { o: 0.5 }], ["path", "M30 30h6M52 18h6M74 38h6M96 26h6M118 36h6", { dash: true, o: 0.5 }]],
  // Rows of bars over qualitative bands with a target tick.
  "bullet-chart": [["fill", 14, 14, 122, 12, 2, { o: 0.12 }], ["fill", 14, 14, 84, 12, 2, { o: 0.2 }], ["fill", 14, 17, 96, 6, 2, { mv: { x: 4 } }], ["path", "M112 11v18", { w: 2.4, color: "orange" }], ["fill", 14, 44, 122, 12, 2, { o: 0.12 }], ["fill", 14, 44, 70, 12, 2, { o: 0.2 }], ["fill", 14, 47, 62, 6, 2], ["path", "M96 41v18", { w: 2.4, color: "orange" }]],
  // Two polygons on a spider grid.
  "radar-chart": [["path", "M75 8l30 22-11 36H56L45 30z", { o: 0.3 }], ["path", "M75 22l16 12-6 20H65l-6-20z", { o: 0.2 }], ["shape", "M75 12l24 20-14 28H62l-8-26z", { o: 0.35 }], ["path", "M75 12l24 20-14 28H62l-8-26z", { w: 2 }], ["path", "M75 24l28 8-10 26H58l-4-20z", { w: 2, color: "orange", mv: { scale: 1.05 } }]],
  // Concentric rings sweeping to their values.
  "radial-bar-chart": [["ring", 75, 40, 30, { o: 0.15, w: 6 }], ["path", "M75 10A30 30 0 1 1 46 48", { w: 6, mv: { opacity: 0.6 } }], ["ring", 75, 40, 20, { o: 0.15, w: 6 }], ["path", "M75 20A20 20 0 0 1 92 50", { w: 6, color: "orange" }], ["ring", 75, 40, 10, { o: 0.15, w: 6 }], ["path", "M75 30A10 10 0 1 1 66 44", { w: 6, color: "blue" }]],
  // Two rings of arcs around a centre; one branch is lit.
  "sunburst-chart": [["ring", 75, 40, 9, { o: 0.4 }], ["path", "M75 25A15 15 0 0 1 90 40", { w: 9 }], ["path", "M90 40A15 15 0 0 1 61 46", { w: 9, color: "orange" }], ["path", "M61 46A15 15 0 0 1 75 25", { w: 9, color: "blue" }], ["path", "M75 14A26 26 0 0 1 96 25", { w: 8, o: 0.6, mv: { scale: 1.05 } }], ["path", "M96 25A26 26 0 0 1 101 40", { w: 8, o: 0.4 }], ["path", "M101 40A26 26 0 0 1 75 66", { w: 8, color: "orange", o: 0.6 }], ["path", "M75 66A26 26 0 0 1 49 40", { w: 8, color: "blue", o: 0.6 }]],
  // Nested tiles; one group zooms.
  treemap: [["fill", 12, 10, 70, 60, 4], ["fill", 85, 10, 53, 34, 4, { color: "orange" }], ["fill", 85, 47, 25, 23, 4, { color: "blue" }], ["fill", 113, 47, 25, 23, 4, { color: "green", mv: { scale: 1.08 } }], ["fill", 16, 46, 30, 20, 3, { o: 0.25 }], ["fill", 49, 46, 29, 20, 3, { o: 0.25 }]],
  // Nodes in columns with ribbons between them.
  "sankey-chart": [["fill", 12, 10, 8, 34, 2], ["fill", 12, 48, 8, 22, 2, { color: "orange" }], ["fill", 70, 8, 8, 26, 2], ["fill", 70, 38, 8, 32, 2, { color: "blue" }], ["fill", 130, 12, 8, 40, 2], ["fill", 130, 56, 8, 14, 2, { color: "green" }], ["shape", "M20 10C45 10 45 8 70 8v18C45 26 45 30 20 30z", { o: 0.25, mv: { opacity: 0.6 } }], ["shape", "M20 30C45 30 45 38 70 38v6C45 44 45 44 20 44z", { o: 0.2 }], ["shape", "M20 48C45 48 45 50 70 50v20C45 70 45 70 20 70z", { o: 0.25, color: "orange" }], ["shape", "M78 8c26 0 26 4 52 4v22c-26 0-26-8-52-8z", { o: 0.25 }], ["shape", "M78 38c26 0 26-4 52-4v18c-26 0-26 4-52 4z", { o: 0.25, color: "blue" }]],
  // Arcs around a circle and ribbons through its middle.
  "chord-chart": [["path", "M75 12A28 28 0 0 1 101 30", { w: 6 }], ["path", "M101 50A28 28 0 0 1 75 68", { w: 6, color: "orange" }], ["path", "M58 62A28 28 0 0 1 49 26", { w: 6, color: "blue" }], ["shape", "M86 16Q75 40 96 54L92 58Q75 40 80 14z", { o: 0.3, mv: { opacity: 0.7 } }], ["shape", "M60 58Q75 40 98 46L96 52Q75 40 56 54z", { o: 0.3, color: "orange" }], ["shape", "M52 32Q75 40 70 66L64 66Q75 40 50 38z", { o: 0.3, color: "blue" }]],
  // Candles with wicks and volume under them.
  "candlestick-chart": [["path", "M22 12v40M40 20v36M58 14v34M76 24v34M94 10v30M112 16v34M130 22v30", { o: 0.6 }], ["fill", 18, 22, 8, 20, 1, { color: "green" }], ["fill", 36, 28, 8, 18, 1, { color: "pink" }], ["fill", 54, 20, 8, 20, 1, { color: "green" }], ["fill", 72, 30, 8, 18, 1, { color: "pink" }], ["fill", 90, 16, 8, 16, 1, { color: "green", mv: { y: -3 } }], ["fill", 108, 24, 8, 18, 1, { color: "green" }], ["fill", 126, 28, 8, 16, 1, { color: "pink" }], ["fill", 18, 62, 8, 6, 1, { o: 0.3 }], ["fill", 36, 60, 8, 8, 1, { o: 0.3 }], ["fill", 54, 64, 8, 4, 1, { o: 0.3 }], ["fill", 72, 58, 8, 10, 1, { o: 0.3 }], ["fill", 90, 61, 8, 7, 1, { o: 0.3 }], ["fill", 108, 63, 8, 5, 1, { o: 0.3 }], ["fill", 126, 60, 8, 8, 1, { o: 0.3 }]],
  // Nodes linked by lines; one hub with neighbours.
  "network-graph": [["path", "M75 40L40 20M75 40L44 60M75 40L110 18M75 40L114 58M110 18L134 34M44 60L20 48M40 20L20 30", { o: 0.45 }], ["dot", 75, 40, 8, { mv: { scale: 1.2 } }], ["dot", 40, 20, 5, { color: "orange" }], ["dot", 44, 60, 5, { color: "orange" }], ["dot", 110, 18, 5, { color: "blue" }], ["dot", 114, 58, 5, { color: "blue" }], ["dot", 134, 34, 3.5, { color: "blue" }], ["dot", 20, 48, 3.5, { color: "orange" }], ["dot", 20, 30, 3.5, { color: "orange" }]],
  // A country cut into regions in tones of the accent.
  "choropleth-map": [["shape", "M14 34l14-10 18 2 10-8 22 4 14-6 20 4 14-2 12 8-4 10 8 8-10 12-22 2-18-4-16 6-20-4-14 4-16-8-8-12z", { o: 0.18 }], ["shape", "M14 34l14-10 18 2 4 22-16 6-16-8z", { o: 0.45 }], ["shape", "M56 18l22 4 2 20-18 6-12-8z", { o: 0.7, mv: { y: -2 } }], ["shape", "M92 16l20 4 6 22-22 6-6-20z", { o: 0.35 }], ["shape", "M118 22l14-2 12 8-4 10 8 8-10 12-18-6z", { o: 0.9 }], ["path", "M14 34l14-10 18 2 10-8 22 4 14-6 20 4 14-2 12 8-4 10 8 8-10 12-22 2-18-4-16 6-20-4-14 4-16-8-8-12z", { o: 0.5, w: 1.2 }]],
};

import { definePlayground } from "../../spec.ts";

interface Values {
  kind: string; quality: number; format: string; view: string; switcher: boolean; scores: boolean; meter: boolean; chart: boolean
  suggestion: boolean; heatFloor: number; flickerMs: number; levelMatch: boolean; samples: number; motion: boolean; nameA: string; nameB: string
}

// a 320 × 200 picture (gradient, dots, a line of text) as PNG, and the same as JPEG / WebP at `q`: synchronous, so
// MarchIDE can hand them to the bare component
function rawPair(q: number, format: string): Record<string, unknown> {
  if (typeof document === "undefined") return {};
  const c = document.createElement("canvas");
  c.width = 320; c.height = 200;
  const g = c.getContext("2d");
  if (!g) return {};
  const bg = g.createLinearGradient(0, 0, 320, 200);
  bg.addColorStop(0, "#1b3a8a"); bg.addColorStop(1, "#f29a4a");
  g.fillStyle = bg; g.fillRect(0, 0, 320, 200);
  for (let i = 0; i < 18; i++) { g.fillStyle = `hsl(${i * 20} 85% 65%)`; g.beginPath(); g.arc(20 + i * 17, 120 + Math.sin(i) * 40, 7, 0, 6.3); g.fill(); }
  g.fillStyle = "#fff"; g.font = "700 26px system-ui, sans-serif"; g.fillText("March A / B", 18, 44);
  return { a: c.toDataURL("image/png"), b: c.toDataURL(`image/${format === "webp" ? "webp" : "jpeg"}`, q) };
}

export default definePlayground<Values>({
  options: [
    { key: "kind", label: "Ortam (kind)", default: "image", options: [{ value: "image", label: "resim" }, { value: "video", label: "video" }, { value: "audio", label: "ses" }], toCode: { image: null } },
    // the demo's own: how hard B is compressed (a and b are files, written as {original} / {copy})
    // MarchIDE's raw component gets the required a / b from here: a small painted picture and its lossy copy (data: URLs)
    { key: "quality", label: "B'nin kalitesi", default: 60, min: 10, max: 95, step: 5, unit: "%", prop: false, toProps: (q, v) => rawPair(Number(q) / 100, v.format) },
    { key: "format", label: "B'nin biçimi", default: "jpeg", options: [{ value: "jpeg", label: "JPEG" }, { value: "webp", label: "WebP" }], prop: false, visibleWhen: (v) => v.kind === "image" },
    { key: "view", label: "Görünüm (view)", default: "split", options: [{ value: "split", label: "bölünmüş" }, { value: "side", label: "yan yana" }, { value: "diff", label: "fark" }, { value: "flicker", label: "titreşim" }],
      visibleWhen: (v) => v.kind !== "audio", toCode: { split: null } },
    { key: "switcher", label: "Görünüm seçici (views)", default: true, prop: "views", visibleWhen: (v) => v.kind !== "audio", toCode: { true: null, false: "{false}" }, toProp: (x) => (x ? undefined : false) },
    { key: "scores", label: "Puanlar (scores)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "meter", label: "Gösterge (meter)", default: true, visibleWhen: (v) => v.scores, toCode: { true: null, false: "{false}" } },
    { key: "chart", label: "Kare grafiği (chart)", default: true, visibleWhen: (v) => v.kind === "video", toCode: { true: null, false: "{false}" } },
    { key: "suggestion", label: "Boyut önerisi (suggestion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "heatFloor", label: "Isı tabanı (heatFloor)", default: 0.6, min: 0.3, max: 0.95, step: 0.05, visibleWhen: (v) => v.kind !== "audio" && v.view === "diff", toCode: (x) => (x === 0.6 ? null : `{${x}}`) },
    { key: "flickerMs", label: "Titreşim süresi (flickerMs)", default: 600, min: 250, max: 1500, step: 50, unit: "ms", visibleWhen: (v) => v.kind !== "audio" && v.view === "flicker", toCode: (x) => (x === 600 ? null : `{${x}}`) },
    { key: "samples", label: "Karşılaştırılan kare (samples)", default: 12, min: 4, max: 24, step: 1, visibleWhen: (v) => v.kind === "video", toCode: (x) => (x === 12 ? null : `{${x}}`) },
    { key: "levelMatch", label: "Ses düzeyi eşitle (levelMatch)", default: true, visibleWhen: (v) => v.kind === "audio", toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "nameA", label: "A'nın adı (labels.a)", default: "Özgün", kind: "text", prop: false },
    { key: "nameB", label: "B'nin adı (labels.b)", default: "Sıkıştırılmış", kind: "text", prop: false },
  ],
  code: {
    // a and b are required: MarchIDE's raw component gets two small painted pictures
    props: { a: "{original}", b: "{copy}" },
  },
});

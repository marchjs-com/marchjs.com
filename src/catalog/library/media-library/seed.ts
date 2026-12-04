// Demo media for the MediaLibrary card, all made here at runtime: pictures drawn on a canvas, sounds synthesized with
// OfflineAudioContext (→ WAV), and short clips recorded from an animated canvas (MediaRecorder; skipped where missing).
// Nested folders, tags, a remix with attribution and two duplicate pairs, so every panel has something to show.
import { createMediaLibrary, type MediaLibrary, type MediaAsset } from "march/media-lib";
import { onFrame } from "march/motion";

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
const canvas = (w: number, h: number): HTMLCanvasElement => Object.assign(document.createElement("canvas"), { width: w, height: h });
const blobOf = (c: HTMLCanvasElement, type = "image/png", q = 0.9): Promise<Blob> => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("toBlob"))), type, q));
async function picture(w: number, h: number, draw: Draw, type?: string): Promise<Blob> { const c = canvas(w, h); draw(c.getContext("2d")!, w, h); return blobOf(c, type); }

const sky = (g: CanvasRenderingContext2D, w: number, h: number, a: string, b: string): void => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, w, h); };
const label = (g: CanvasRenderingContext2D, w: number, h: number, text: string, color = "rgba(255,255,255,.92)"): void => {
  g.font = `600 ${Math.round(h / 11)}px system-ui, sans-serif`; g.fillStyle = color; g.textAlign = "left"; g.fillText(text, w * 0.06, h * 0.9);
};
// a little seeded randomness: the same picture every time
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const sunset = (hue: number, name: string): Draw => (g, w, h) => {
  sky(g, w, h, `hsl(${hue} 80% 62%)`, `hsl(${(hue + 40) % 360} 85% 55%)`);
  g.fillStyle = `hsl(${(hue + 50) % 360} 100% 75%)`; g.beginPath(); g.arc(w * 0.62, h * 0.58, h * 0.16, 0, Math.PI * 2); g.fill();
  g.fillStyle = `hsl(${(hue + 200) % 360} 45% 28%)`; g.fillRect(0, h * 0.64, w, h * 0.36);
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = Math.max(2, h / 120);
  for (let i = 0; i < 6; i++) { const y = h * (0.68 + i * 0.05); g.beginPath(); g.moveTo(w * (0.45 - i * 0.02), y); g.lineTo(w * (0.8 + i * 0.02), y); g.stroke(); }
  label(g, w, h, name);
};
const peaks = (hue: number, name: string, seed: number): Draw => (g, w, h) => {
  sky(g, w, h, `hsl(${hue} 60% 85%)`, `hsl(${hue} 50% 65%)`);
  const r = rnd(seed);
  for (let layer = 0; layer < 3; layer++) {
    g.fillStyle = `hsl(${hue + layer * 8} ${30 + layer * 10}% ${55 - layer * 14}%)`;
    g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += w / 6) g.lineTo(x, h * (0.35 + layer * 0.15 + r() * 0.2));
    g.lineTo(w, h); g.fill();
  }
  label(g, w, h, name);
};
const balloons = (name: string): Draw => (g, w, h) => {
  sky(g, w, h, "#7cc6ff", "#ffd7a8");
  const r = rnd(7);
  for (let i = 0; i < 9; i++) {
    const x = w * (0.1 + r() * 0.8), y = h * (0.15 + r() * 0.5), s = h * (0.05 + r() * 0.06);
    g.fillStyle = `hsl(${Math.round(r() * 360)} 80% 58%)`; g.beginPath(); g.ellipse(x, y, s, s * 1.2, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#6b4a2b"; g.fillRect(x - s * 0.25, y + s * 1.35, s * 0.5, s * 0.35);
  }
  g.fillStyle = "#c98b5a"; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += w / 8) g.lineTo(x, h * (0.78 + Math.sin(x / 40) * 0.04)); g.lineTo(w, h); g.fill();
  label(g, w, h, name);
};
const lighthouse = (name: string): Draw => (g, w, h) => {
  sky(g, w, h, "#16213e", "#3a5a8c");
  g.fillStyle = "rgba(255,240,170,.25)"; g.beginPath(); g.moveTo(w * 0.5, h * 0.3); g.lineTo(w, h * 0.12); g.lineTo(w, h * 0.42); g.fill();
  g.fillStyle = "#f4f1ea"; g.fillRect(w * 0.45, h * 0.3, w * 0.1, h * 0.5);
  g.fillStyle = "#d94f4f"; for (let i = 0; i < 3; i++) g.fillRect(w * 0.45, h * (0.38 + i * 0.13), w * 0.1, h * 0.05);
  g.fillStyle = "#ffe48a"; g.fillRect(w * 0.46, h * 0.25, w * 0.08, h * 0.06);
  g.fillStyle = "#0d1b2a"; g.fillRect(0, h * 0.8, w, h * 0.2);
  label(g, w, h, name);
};
const pattern = (hue: number, name: string, kind: number): Draw => (g, w, h) => {
  g.fillStyle = `hsl(${hue} 70% 94%)`; g.fillRect(0, 0, w, h);
  const n = 7;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    g.fillStyle = `hsl(${(hue + (i + j) * 14) % 360} 75% ${45 + ((i * j) % 4) * 8}%)`;
    const x = (i + 0.5) * (w / n), y = (j + 0.5) * (h / n), s = Math.min(w, h) / n * 0.38;
    g.beginPath();
    if (kind === 0) g.arc(x, y, s, 0, Math.PI * 2);
    else if (kind === 1) g.rect(x - s, y - s, s * 2, s * 2);
    else { g.moveTo(x, y - s); g.lineTo(x + s, y + s); g.lineTo(x - s, y + s); }
    g.fill();
  }
  label(g, w, h, name, `hsl(${hue} 40% 20%)`);
};
const badge = (hue: number, text: string): Draw => (g, w, h) => {
  const s = g.createRadialGradient(w * 0.3, h * 0.2, 10, w / 2, h / 2, w * 0.75);
  s.addColorStop(0, `hsl(${hue} 90% 66%)`); s.addColorStop(1, `hsl(${(hue + 60) % 360} 80% 38%)`);
  g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = "rgba(255,255,255,.95)"; g.font = `800 ${Math.round(h / 3.2)}px system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2);
};

// ------------------------------------------------------------------ sounds (16-bit PCM WAV)
function wav(buf: AudioBuffer): Blob {
  const data = buf.getChannelData(0), n = data.length, out = new DataView(new ArrayBuffer(44 + n * 2));
  const str = (o: number, s: string): void => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  str(0, "RIFF"); out.setUint32(4, 36 + n * 2, true); str(8, "WAVE"); str(12, "fmt "); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true);
  out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true); str(36, "data"); out.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i]!)) * 0x7fff, true);
  return new Blob([out], { type: "audio/wav" });
}
async function sound(seconds: number, build: (ctx: OfflineAudioContext) => void): Promise<Blob | null> {
  const C = (globalThis as { OfflineAudioContext?: typeof OfflineAudioContext }).OfflineAudioContext;
  if (!C) return null;
  const ctx = new C(1, Math.round(22050 * seconds), 22050);
  build(ctx);
  return wav(await ctx.startRendering());
}
const tone = (ctx: OfflineAudioContext, f: number, at: number, len: number, type: OscillatorType = "sine", vol = 0.4, slide?: number): void => {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, at); if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + len);
  g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + len + 0.02);
};
const SOUNDS: { name: string; seconds: number; tags: string[]; build: (c: OfflineAudioContext) => void }[] = [
  { name: "Zil.wav", seconds: 2.4, tags: ["bildirim"], build: (c) => { for (const [f, v] of [[880, 0.35], [1320, 0.18], [2640, 0.08]] as const) tone(c, f, 0, 2.3, "sine", v); } },
  { name: "Kuş cıvıltısı.wav", seconds: 1.6, tags: ["doğa"], build: (c) => { for (let i = 0; i < 6; i++) tone(c, 2400 + i * 120, i * 0.22, 0.12, "sine", 0.3, 3600); } },
  { name: "Davul ritmi.wav", seconds: 3.2, tags: ["ritim"], build: (c) => { for (let i = 0; i < 8; i++) { tone(c, 140, i * 0.4, 0.3, "sine", 0.7, 45); if (i % 2) tone(c, 900, i * 0.4 + 0.2, 0.06, "square", 0.08); } } },
  { name: "Akor.wav", seconds: 3, tags: ["müzik"], build: (c) => { for (const f of [261.6, 329.6, 392, 523.3]) tone(c, f, 0, 2.9, "triangle", 0.16); } },
  { name: "Başarı.wav", seconds: 1.2, tags: ["bildirim", "oyun"], build: (c) => { [523.3, 659.3, 784, 1046.5].forEach((f, i) => tone(c, f, i * 0.12, 0.5, "square", 0.12)); } },
];

// ------------------------------------------------------------------ clips (a canvas recorded for a moment)
async function clip(seconds: number, draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void): Promise<Blob | null> {
  const R = (globalThis as { MediaRecorder?: typeof MediaRecorder }).MediaRecorder;
  const c = canvas(480, 270), g = c.getContext("2d")!;
  if (!R || !c.captureStream) return null;
  const type = ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find((x) => R.isTypeSupported(x));
  if (!type) return null;
  const rec = new R(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 900_000 });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const done = new Promise<void>((res) => { rec.onstop = () => res(); });
  let t0 = -1;
  draw(g, c.width, c.height, 0);
  const stop = onFrame((t) => { if (t0 < 0) t0 = t; draw(g, c.width, c.height, (t - t0) / 1000); }, { essential: true });
  rec.start(200);
  await new Promise((r) => setTimeout(r, seconds * 1000));
  rec.stop(); stop();
  await done;
  return new Blob(parts, { type: type.split(";")[0] });
}
const CLIPS: { name: string; seconds: number; folder: string; tags: string[]; draw: (g: CanvasRenderingContext2D, w: number, h: number, t: number) => void }[] = [
  { name: "Dalgalar.webm", seconds: 2.5, folder: "/Klipler", tags: ["deniz"], draw: (g, w, h, t) => {
    sky(g, w, h, "#8fd3ff", "#1d6fa3");
    for (let k = 0; k < 4; k++) { g.fillStyle = `rgba(255,255,255,${0.15 + k * 0.08})`; g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (0.55 + k * 0.1) + Math.sin(x / 40 + t * 3 + k) * 10); g.lineTo(w, h); g.fill(); }
  } },
  { name: "Dönen kareler.webm", seconds: 2, folder: "/Klipler", tags: ["soyut"], draw: (g, w, h, t) => {
    g.fillStyle = "#1b1036"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { g.save(); g.translate(w / 2, h / 2); g.rotate(t * (0.6 + i * 0.25)); g.strokeStyle = `hsl(${i * 50 + t * 60} 85% 65%)`; g.lineWidth = 4; const s = 30 + i * 22; g.strokeRect(-s / 2, -s / 2, s, s); g.restore(); }
  } },
  { name: "Gün doğumu.webm", seconds: 3, folder: "/Gezi/2026", tags: ["gökyüzü"], draw: (g, w, h, t) => {
    sky(g, w, h, `hsl(${220 - t * 25} 60% ${30 + t * 10}%)`, `hsl(${30 + t * 5} 90% ${55 + t * 5}%)`);
    g.fillStyle = "#ffe07a"; g.beginPath(); g.arc(w * 0.5, h * (0.9 - t * 0.12), 36, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2b2b45"; g.fillRect(0, h * 0.78, w, h * 0.22);
  } },
];

// ------------------------------------------------------------------ the library
interface Pic { name: string; w: number; h: number; draw: Draw; folder: string; tags: string[]; type?: string; starred?: boolean; source?: MediaAsset["source"] }
const PICS: Pic[] = [
  { name: "Gün batımı 01.png", w: 960, h: 640, draw: sunset(18, "Gün batımı"), folder: "/Gezi/2026", tags: ["deniz", "gökyüzü"], starred: true },
  { name: "Gün batımı 02.png", w: 960, h: 640, draw: sunset(330, "Akşam"), folder: "/Gezi/2026", tags: ["deniz", "gökyüzü"] },
  { name: "Mor akşam.png", w: 640, h: 960, draw: sunset(270, "Mor akşam"), folder: "/Gezi/2026", tags: ["gökyüzü"] },
  { name: "Kapadokya balonları.png", w: 1200, h: 800, draw: balloons("Kapadokya"), folder: "/Gezi/Kapadokya", tags: ["gökyüzü", "balon"], starred: true },
  { name: "Kapadokya balonları (küçük).png", w: 600, h: 400, draw: balloons("Kapadokya"), folder: "/Gezi/Kapadokya", tags: ["balon"] },
  { name: "Peri bacaları.png", w: 900, h: 900, draw: peaks(28, "Peri bacaları", 11), folder: "/Gezi/Kapadokya", tags: ["dağ"] },
  { name: "Kaçkarlar.png", w: 1280, h: 720, draw: peaks(200, "Kaçkarlar", 3), folder: "/Gezi/Karadeniz", tags: ["dağ", "yayla"] },
  { name: "Yayla sabahı.png", w: 720, h: 960, draw: peaks(140, "Yayla", 5), folder: "/Gezi/Karadeniz", tags: ["yayla"] },
  { name: "Deniz feneri.png", w: 800, h: 1000, draw: lighthouse("Deniz feneri"), folder: "/Gezi/2026", tags: ["deniz", "gece"] },
  { name: "Deniz feneri kopya.jpg", w: 800, h: 1000, draw: lighthouse("Deniz feneri"), folder: "/İndirilenler", tags: [], type: "image/jpeg" },
  { name: "Benekler.png", w: 800, h: 800, draw: pattern(330, "Benekler", 0), folder: "/Tasarım/Desenler", tags: ["desen"] },
  { name: "Kareler.png", w: 800, h: 800, draw: pattern(190, "Kareler", 1), folder: "/Tasarım/Desenler", tags: ["desen"] },
  { name: "Üçgenler.png", w: 1000, h: 700, draw: pattern(40, "Üçgenler", 2), folder: "/Tasarım/Desenler", tags: ["desen"] },
  { name: "Rozet A.png", w: 512, h: 512, draw: badge(260, "A"), folder: "/Tasarım/Rozetler", tags: ["rozet"] },
  { name: "Rozet B.png", w: 512, h: 512, draw: badge(150, "B"), folder: "/Tasarım/Rozetler", tags: ["rozet"] },
  { name: "Rozet 7.png", w: 512, h: 512, draw: badge(20, "7"), folder: "/Tasarım/Rozetler", tags: ["rozet", "oyun"] },
  { name: "Kapak taslağı.png", w: 1280, h: 720, draw: sunset(200, "Kapak"), folder: "/Tasarım", tags: ["kapak"],
    source: { from: "photo-editor", id: "kapak-1", author: "Elif" } },
  { name: "Afiş taslağı.png", w: 720, h: 1080, draw: pattern(280, "Afiş", 0), folder: "/Tasarım", tags: ["afiş"], source: { from: "meme-maker", author: "Can" } },
  { name: "Sis.png", w: 960, h: 640, draw: peaks(220, "Sis", 17), folder: "/", tags: ["dağ"] },
  { name: "Turuncu.png", w: 640, h: 640, draw: badge(30, "◐"), folder: "/", tags: [] },
  { name: "Gece mavisi.png", w: 960, h: 540, draw: sunset(230, "Gece"), folder: "/", tags: ["gece", "gökyüzü"] },
  { name: "Kıyı.png", w: 1100, h: 700, draw: sunset(170, "Kıyı"), folder: "/Gezi/Karadeniz", tags: ["deniz"] },
  { name: "Lale bahçesi.png", w: 900, h: 600, draw: pattern(350, "Lale", 2), folder: "/Gezi/2026", tags: ["çiçek"] },
  { name: "Sarı rozet.png", w: 400, h: 400, draw: badge(50, "★"), folder: "/Tasarım/Rozetler", tags: ["rozet"] },
];

let shared: MediaLibrary | null = null;
/** The demo library: made once per page, filled in the background (tiles arrive as they are made). */
export function demoLibrary(): MediaLibrary {
  if (shared) return shared;
  const lib = (shared = createMediaLibrary({ store: "memory", name: "media-library-demo" }));
  const now = Date.now(), hour = 3600_000;
  void (async () => {
    let i = 0;
    for (const p of PICS) {
      const b = await picture(p.w, p.h, p.draw, p.type);
      await lib.add(new File([b], p.name, { type: b.type }), { folder: p.folder, tags: p.tags, created: now - (PICS.length - i++) * 7 * hour, ...(p.starred ? { starred: true } : {}), ...(p.source ? { source: p.source } : {}) });
    }
    await lib.addFolder("/Sesler/Efektler");
    let k = 0;
    for (const s of SOUNDS) {
      const b = await sound(s.seconds, s.build);
      if (b) await lib.add(new File([b], s.name, { type: "audio/wav" }), { folder: k < 2 ? "/Sesler/Efektler" : "/Sesler", tags: s.tags, duration: s.seconds, created: now - (k++ + 2) * 5 * hour });
    }
    for (const c of CLIPS) {
      const b = await clip(c.seconds, c.draw);
      if (b) await lib.add(new File([b], c.name, { type: b.type }), { folder: c.folder, tags: c.tags, duration: c.seconds, width: 480, height: 270, created: now - hour });
    }
  })();
  return lib;
}

/** An empty library, for the empty state. */
let none: MediaLibrary | null = null;
export const emptyLibrary = (): MediaLibrary => (none ??= createMediaLibrary({ store: "memory", name: "media-library-empty" }));

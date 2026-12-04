// Self-made demo media for QualityCompare: no outside files.
//   image: a picture painted on a canvas (PNG) and the same picture re-encoded as JPEG / WebP at a chosen quality
//   video: one canvas animation recorded twice at once (a high and a low bitrate)
//   audio: a synthesized tune as a 16-bit WAV and a rough copy (lower sample rate, 8-bit)
import { onFrame } from "march/motion";

export interface Pair { a: Blob; b: Blob }

function paint(c: HTMLCanvasElement, t = 0): void {
  const g = c.getContext("2d")!, W = c.width, H = c.height;
  const sky = g.createLinearGradient(0, 0, W, H);
  sky.addColorStop(0, "#14306e"); sky.addColorStop(0.5, `hsl(${(285 + t * 30) % 360} 60% 45%)`); sky.addColorStop(1, "#ffb35c");
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `hsla(${(i * 37 + t * 40) % 360} 85% ${55 + (i % 3) * 10}% / .75)`;
    g.beginPath();
    g.arc(W * (0.5 + Math.cos(i * 1.7 + t) * 0.42), H * (0.5 + Math.sin(i * 2.3 + t * 1.3) * 0.4), 6 + (i % 7) * 5, 0, Math.PI * 2);
    g.fill();
  }
  // fine lines and text: where lossy codecs show first
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 1;
  for (let x = 0; x < W; x += 9) { g.beginPath(); g.moveTo(x, H * 0.82); g.lineTo(x + 30, H); g.stroke(); }
  g.fillStyle = "#fff"; g.font = `700 ${Math.round(H / 9)}px system-ui, sans-serif`; g.fillText("March · A / B", W * 0.06, H * 0.18);
  g.font = `400 ${Math.round(H / 26)}px system-ui, sans-serif`; g.fillText("ince yazı, keskin kenar, yumuşak gradyan", W * 0.06, H * 0.27);
}

const canvas = (w: number, h: number): HTMLCanvasElement => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const blobOf = (c: HTMLCanvasElement, type: string, q?: number): Promise<Blob> => new Promise((res) => c.toBlob((b) => res(b!), type, q));

let png: Promise<Blob> | null = null;
/** The original picture (PNG) and a lossy copy at `quality` (0–1). */
export async function imagePair(format: "jpeg" | "webp", quality: number): Promise<Pair> {
  png ??= (() => { const c = canvas(960, 600); paint(c); return blobOf(c, "image/png"); })();
  const a = await png;
  const img = document.createElement("img");
  img.src = URL.createObjectURL(a);
  await img.decode();
  const c = canvas(img.naturalWidth, img.naturalHeight);
  c.getContext("2d")!.drawImage(img, 0, 0);
  URL.revokeObjectURL(img.src);
  return { a, b: await blobOf(c, `image/${format}`, quality) };
}

/** A 3-second animation recorded at a high and a low bitrate at the same time (null where recording is missing). */
export async function videoPair(lowBitrate: number): Promise<Pair | null> {
  const MR = (globalThis as { MediaRecorder?: typeof MediaRecorder }).MediaRecorder;
  const type = MR && ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"].find((m) => MR.isTypeSupported(m));
  if (!MR || !type) return null;
  const c = canvas(640, 360);
  const stream = c.captureStream(30);
  const rec = (bits: number): { stop(): Promise<Blob> } => {
    const r = new MR(stream, { mimeType: type, videoBitsPerSecond: bits }), parts: Blob[] = [];
    r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    const done = new Promise<Blob>((res) => { r.onstop = () => res(new Blob(parts, { type: type.split(";")[0] })); });
    r.start(500);
    return { stop: () => { r.stop(); return done; } };
  };
  paint(c);
  const hi = rec(8_000_000), lo = rec(lowBitrate);
  const start = performance.now();
  await new Promise<void>((res) => {
    const off = onFrame(() => { const t = performance.now() - start; paint(c, t / 1000); if (t >= 3000) { off(); res(); } });
  });
  const [a, b] = await Promise.all([hi.stop(), lo.stop()]);
  stream.getTracks().forEach((tr) => tr.stop());
  return { a, b };
}

// a WAV file from mono samples (16 or 8 bit)
function wav(samples: Float32Array, rate: number, bits: 8 | 16): Blob {
  const bytes = bits / 8, buf = new ArrayBuffer(44 + samples.length * bytes), v = new DataView(buf);
  const s = (o: number, txt: string): void => { for (let i = 0; i < txt.length; i++) v.setUint8(o + i, txt.charCodeAt(i)); };
  s(0, "RIFF"); v.setUint32(4, 36 + samples.length * bytes, true); s(8, "WAVE"); s(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * bytes, true);
  v.setUint16(32, bytes, true); v.setUint16(34, bits, true); s(36, "data"); v.setUint32(40, samples.length * bytes, true);
  for (let i = 0; i < samples.length; i++) {
    const x = Math.max(-1, Math.min(1, samples[i]!));
    if (bits === 16) v.setInt16(44 + i * 2, x * 32767, true); else v.setUint8(44 + i, Math.round((x + 1) * 127.5));
  }
  return new Blob([buf], { type: "audio/wav" });
}

async function tune(rate: number): Promise<Float32Array> {
  const ctx = new OfflineAudioContext(1, rate * 4, rate);
  const notes = [261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23];
  notes.forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t0 = i * 0.45;
    o.type = i % 2 ? "triangle" : "sawtooth"; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.3, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.9);
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + 1);
  });
  return (await ctx.startRendering()).getChannelData(0);
}

/** A tune as a 16-bit 44.1 kHz WAV, and a copy at a lower rate (`quality` 0–1: 22 / 16 / 11 kHz) and 8 bits. */
export async function audioPair(quality: number): Promise<Pair> {
  const rate = quality >= 0.7 ? 22050 : quality >= 0.4 ? 16000 : 11025;
  const [hi, lo] = await Promise.all([tune(44100), tune(rate)]);
  return { a: wav(hi, 44100, 16), b: wav(lo, rate, 8) };
}

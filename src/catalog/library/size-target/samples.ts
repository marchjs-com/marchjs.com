// Self-made demo media for SizeTarget: a photo-like picture painted on a canvas (sky gradient, hills, sun, grain so it
// does not compress to nothing) and a 4-second clip recorded from an animated canvas. No outside files.
import { onFrame } from "march/motion";

/** A 2400 × 1600 PNG "photo" (a few MB thanks to the grain). */
export async function samplePhoto(): Promise<File> {
  const c = document.createElement("canvas");
  c.width = 2400; c.height = 1600;
  const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, 1600);
  sky.addColorStop(0, "#1d3b8f"); sky.addColorStop(0.55, "#f08a4b"); sky.addColorStop(1, "#ffd27a");
  g.fillStyle = sky; g.fillRect(0, 0, 2400, 1600);
  g.fillStyle = "#fff3c4"; g.beginPath(); g.arc(1650, 820, 170, 0, Math.PI * 2); g.fill();
  const hills = ["#5a2d5c", "#3b1f4a", "#22142f"];
  hills.forEach((col, i) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 1600);
    for (let x = 0; x <= 2400; x += 40) g.lineTo(x, 1000 + i * 170 + Math.sin(x / (260 - i * 50) + i) * (90 - i * 20));
    g.lineTo(2400, 1600); g.fill();
  });
  // grain: what makes a real photo heavy
  const img = g.getImageData(0, 0, 2400, 1600);
  for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * 34; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
  g.putImageData(img, 0, 0);
  g.fillStyle = "rgba(255,255,255,.85)"; g.font = "600 64px system-ui, sans-serif"; g.fillText("March · örnek fotoğraf", 80, 140);
  const blob = await new Promise<Blob>((res) => c.toBlob((b) => res(b!), "image/png"));
  return new File([blob], "gun-batimi.png", { type: "image/png" });
}

/** A 4-second 1280 × 720 clip recorded from a canvas animation (WebM where the browser records it). */
export async function sampleClip(): Promise<File | null> {
  const MR = (globalThis as { MediaRecorder?: typeof MediaRecorder }).MediaRecorder;
  if (!MR) return null;
  const c = document.createElement("canvas");
  c.width = 1280; c.height = 720;
  const g = c.getContext("2d")!;
  const draw = (t: number): void => {
    const k = t / 1000;
    const bg = g.createLinearGradient(0, 0, 1280, 720);
    bg.addColorStop(0, `hsl(${(k * 40) % 360} 70% 45%)`); bg.addColorStop(1, `hsl(${(k * 40 + 140) % 360} 70% 35%)`);
    g.fillStyle = bg; g.fillRect(0, 0, 1280, 720);
    for (let i = 0; i < 24; i++) {
      g.fillStyle = `hsla(${i * 15} 90% 70% / .8)`;
      g.beginPath(); g.arc(640 + Math.cos(k * 1.3 + i) * (120 + i * 18), 360 + Math.sin(k * 1.7 + i * 0.6) * (80 + i * 10), 18 + (i % 5) * 6, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = "#fff"; g.font = "700 72px system-ui, sans-serif"; g.fillText(`${(4 - Math.min(4, k)).toFixed(1)} s`, 60, 110);
  };
  const type = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"].find((m) => MR.isTypeSupported(m));
  if (!type) return null;
  const stream = c.captureStream(30);
  const rec = new MR(stream, { mimeType: type, videoBitsPerSecond: 12_000_000 });
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const start = performance.now();
  draw(0);
  const stopped = new Promise<void>((res) => { rec.onstop = () => res(); });
  rec.start(500);
  // the drawing runs on the motion engine's clock, stopped after 4 s
  const stop = onFrame(() => {
    const t = performance.now() - start;
    draw(t);
    if (t >= 4000 && rec.state === "recording") { rec.stop(); stop(); }
  });
  await stopped;
  stream.getTracks().forEach((tr) => tr.stop());
  return new File(parts, `klip.${type.includes("mp4") ? "mp4" : "webm"}`, { type: type.split(";")[0] });
}

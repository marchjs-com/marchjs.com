// Self-made test clips for FlashReport, recorded from a canvas that is never on the page (nothing flashes on screen
// while it records). 3 seconds at 160 × 90: calm colours drifting, and in the middle second, depending on the kind:
//   strobe   full-frame black / white swaps 12 times (6 flashes in that second: over WCAG 2.3.1's limit of 3)
//   red      saturated red / black swaps (a red flash)
//   stripes  high-contrast black / white stripes (a pattern warning, no flash)
//   calm     nothing (passes)
// The demo shows the clip small, paused and behind the warning card.
import { onFrame } from "march/motion";

export type ClipKind = "strobe" | "red" | "stripes" | "calm";
const W = 160, H = 90, SECONDS = 3;

function draw(g: CanvasRenderingContext2D, kind: ClipKind, t: number): void {
  const k = t / 1000;
  if (k >= 1 && k < 2 && kind !== "calm") {
    const on = Math.floor((k - 1) * 12) % 2 === 1;
    if (kind === "strobe") { g.fillStyle = on ? "#fff" : "#000"; g.fillRect(0, 0, W, H); return; }
    if (kind === "red") { g.fillStyle = on ? "#ff0000" : "#000"; g.fillRect(0, 0, W, H); return; }
    for (let x = 0; x < W; x += 4) { g.fillStyle = (x / 4) % 2 ? "#fff" : "#000"; g.fillRect(x, 0, 4, H); }
    return;
  }
  const bg = g.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, `hsl(${(200 + k * 25) % 360} 45% 40%)`); bg.addColorStop(1, `hsl(${(260 + k * 25) % 360} 45% 30%)`);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,255,255,.6)";
  g.beginPath(); g.arc(W / 2 + Math.cos(k * 2) * 40, H / 2 + Math.sin(k * 2) * 20, 10, 0, Math.PI * 2); g.fill();
}

const cache = new Map<ClipKind, Promise<Blob | null>>();
/** The clip of a kind (recorded once, about 3 seconds); null where the browser cannot record a canvas. */
export function clip(kind: ClipKind): Promise<Blob | null> {
  let p = cache.get(kind);
  if (!p) { p = record(kind); cache.set(kind, p); }
  return p;
}

async function record(kind: ClipKind): Promise<Blob | null> {
  const MR = (globalThis as { MediaRecorder?: typeof MediaRecorder }).MediaRecorder;
  const type = MR && ["video/webm;codecs=vp8", "video/webm", "video/mp4"].find((m) => MR.isTypeSupported(m));
  if (!MR || !type) return null;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  const stream = c.captureStream(30);
  const r = new MR(stream, { mimeType: type, videoBitsPerSecond: 2_000_000 }), parts: Blob[] = [];
  r.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  const done = new Promise<void>((res) => { r.onstop = () => res(); });
  draw(g, kind, 0);
  r.start(500);
  const start = performance.now();
  // drawn on the motion engine's clock (essential: recording must not stop when motion is paused)
  await new Promise<void>((res) => {
    const off = onFrame(() => { const t = performance.now() - start; draw(g, kind, t); if (t >= SECONDS * 1000) { off(); res(); } }, { essential: true });
  });
  r.stop();
  await done;
  stream.getTracks().forEach((tr) => tr.stop());
  return new Blob(parts, { type: type.split(";")[0] });
}

#!/usr/bin/env node
// The site's own demo media for the player and caption pages (public/media/): every sound is synthesized here, every
// text is ours, so nothing in it belongs to anyone else. Audio is WAV (mono, 16-bit; music 22.05 kHz, speech 16 kHz:
// every browser plays it, no encoder needed); the video and the JPEG covers are drawn on a canvas in headless Edge /
// Chrome and encoded there with WebCodecs (VP9 + Opus, each frame at its own time, no real-time recording), then put
// into WebM here (a small muxer that writes the duration and cues, so players can seek).
//   node tools/gen-media.mjs              everything (the video part needs Edge / Chrome; BROWSER_PATH)
//   node tools/gen-media.mjs --no-video   audio, captions, lyrics, SVG covers only
// Files (public/media/):
//   melody.wav (20 s song: chords, bass, drums, a lead that carries the sung line) + melody.lrc (enhanced LRC, word
//     times, duet v1/v2, a background line [bg:]), melody.srt, melody.vtt (voices <v>, word times), melody.chapters.vtt
//   beat.wav (12 s drum loop, 120 BPM), voice.wav (+ voice.vtt) a voice message, podcast-1.wav / podcast-2.wav (+ .vtt
//     with speakers and word times; each has a 1.5 s silence inside), track-a/b/c.wav (a queue: a → b are one piece cut
//     in two, gapless; c another piece, for crossfades)
//   video.webm (12 s scene: gradient, moving shapes, a ticking clock, "MARCH" burned in near the bottom) + video.tr.vtt,
//     video.en.vtt, video.chapters.vtt, video-thumbs.jpg + video-thumbs.vtt (WebVTT thumbnail sprite)
//   cover-1..4.svg (+ .jpg): abstract covers
// The speech is formant synthesis driven by the transcript's own letters, so the cue and word times of the .vtt files
// are the times the sounds really have.
import { writeFileSync, mkdirSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(SITE, "public", "media");
mkdirSync(OUT, { recursive: true });
const written = [];
const put = (name, data) => { writeFileSync(join(OUT, name), data); written.push(name); };

// ---------------------------------------------------------------- basics
/** A seeded random source (mulberry32): the same files on every run. */
function rng(seed) { return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mtof = (m) => 440 * 2 ** ((m - 69) / 12);
const TAU = Math.PI * 2;

/** 16-bit mono PCM WAV, normalized to a peak of -1 dBFS. */
function wav(samples, sr) {
  let peak = 0; for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const k = peak > 0 ? 0.89 / peak : 1;
  const b = Buffer.alloc(44 + samples.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + samples.length * 2, 4); b.write("WAVE", 8); b.write("fmt ", 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28);
  b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(samples.length * 2, 40);
  for (let i = 0; i < samples.length; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(samples[i] * k * 32767))), 44 + i * 2);
  return b;
}

/** Attack / decay / sustain / release envelope at time t of a note that is held for `hold` seconds. */
function adsr(t, hold, a, d, s, r) {
  if (t < 0) return 0;
  if (t < a) return t / a;
  if (t < a + d) return 1 - (1 - s) * ((t - a) / d);
  if (t < hold) return s;
  const x = t - hold; return x < r ? s * (1 - x / r) : 0;
}

/** Schroeder reverb (4 combs, 2 allpasses): a small room for the lead and the pads. */
function reverb(input, sr, { mix = 0.22, room = 0.78, damp = 0.35 } = {}) {
  const sc = sr / 44100, out = new Float32Array(input.length);
  const combs = [1116, 1188, 1277, 1356].map((n) => ({ buf: new Float32Array(Math.round(n * sc)), i: 0, f: 0 }));
  const aps = [556, 441].map((n) => ({ buf: new Float32Array(Math.round(n * sc)), i: 0 }));
  for (let n = 0; n < input.length; n++) {
    const x = input[n] * 0.2; let y = 0;
    for (const c of combs) { const o = c.buf[c.i]; c.f = o * (1 - damp) + c.f * damp; c.buf[c.i] = x + c.f * room; c.i = (c.i + 1) % c.buf.length; y += o; }
    for (const a of aps) { const o = a.buf[a.i]; const v = -y + o; a.buf[a.i] = y + o * 0.5; a.i = (a.i + 1) % a.buf.length; y = v; }
    out[n] = input[n] + y * mix;
  }
  return out;
}

/** Adds `src` into `dst` at sample `at`, scaled. */
const mixIn = (dst, src, at, gain = 1) => { for (let i = 0; i < src.length && at + i < dst.length; i++) if (at + i >= 0) dst[at + i] += src[i] * gain; };

// ---------------------------------------------------------------- instruments (each returns its samples)
/** A soft lead: a few harmonics, delayed vibrato. `bright` adds upper harmonics (the second singer). */
function lead(freq, dur, sr, { bright = 0, vib = 5.2 } = {}) {
  const n = Math.ceil((dur + 0.12) * sr), out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, v = t > 0.12 ? Math.sin(TAU * vib * t) * 0.006 * Math.min(1, (t - 0.12) * 4) : 0;
    ph += TAU * freq * (1 + v) / sr;
    let s = 0; for (let h = 1; h <= 6 + bright * 4; h++) s += Math.sin(ph * h) / h ** (1.6 - bright * 0.4);
    out[i] = s * adsr(t, dur, 0.015, 0.12, 0.72, 0.1);
  }
  return out;
}
/** A pad chord: detuned sawtooth-like voices with a slow attack. */
function pad(midis, dur, sr) {
  const n = Math.ceil((dur + 0.4) * sr), out = new Float32Array(n);
  for (const m of midis) for (const det of [-0.004, 0.004]) {
    const f = mtof(m) * (1 + det);
    for (let i = 0; i < n; i++) { const t = i / sr; let s = 0; for (let h = 1; h <= 7; h++) s += Math.sin(TAU * f * h * t) / (h * h * 0.7 + 0.3); out[i] += s * adsr(t, dur, 0.18, 0.3, 0.7, 0.35) * 0.18; }
  }
  return out;
}
/** A round plucked bass. */
function bass(freq, dur, sr) {
  const n = Math.ceil((dur + 0.08) * sr), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / sr; out[i] = (Math.sin(TAU * freq * t) + 0.35 * Math.sin(TAU * 2 * freq * t) + 0.12 * Math.sin(TAU * 3 * freq * t)) * adsr(t, dur, 0.006, 0.18, 0.55, 0.06); }
  return out;
}
/** Karplus-Strong plucked string. */
function pluck(freq, dur, sr, rand, { decay = 0.996, tone = 0.5 } = {}) {
  const n = Math.ceil(dur * sr), out = new Float32Array(n), p = Math.max(2, Math.round(sr / freq)), buf = new Float32Array(p);
  for (let i = 0; i < p; i++) buf[i] = rand() * 2 - 1;
  let j = 0;
  for (let i = 0; i < n; i++) { const a = buf[j], b = buf[(j + 1) % p]; buf[j] = (a * (1 - tone) + b * tone) * decay; out[i] = a; j = (j + 1) % p; }
  for (let i = 0; i < n; i++) out[i] *= Math.min(1, (n - i) / (0.05 * sr));
  return out;
}
/** An electric-piano-like FM tone. */
function epiano(freq, dur, sr) {
  const n = Math.ceil((dur + 0.3) * sr), out = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / sr, idx = 1.6 * Math.exp(-t * 6); out[i] = Math.sin(TAU * freq * t + idx * Math.sin(TAU * freq * 1 * t)) * adsr(t, dur, 0.004, 0.6, 0.35, 0.3) * Math.exp(-t * 0.8); }
  return out;
}
function kick(sr) { const n = Math.round(0.4 * sr), out = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / sr; ph += TAU * (45 + 85 * Math.exp(-t * 28)) / sr; out[i] = Math.sin(ph) * Math.exp(-t * 7.5) * (t < 0.002 ? t / 0.002 : 1); } return out; }
function snare(sr, rand) { const n = Math.round(0.22 * sr), out = new Float32Array(n); let lp = 0; for (let i = 0; i < n; i++) { const t = i / sr, w = rand() * 2 - 1; lp += (w - lp) * 0.55; out[i] = (w - lp) * 0.8 * Math.exp(-t * 18) + Math.sin(TAU * 185 * t) * 0.5 * Math.exp(-t * 30); } return out; }
function hat(sr, rand, open = false) { const n = Math.round((open ? 0.18 : 0.05) * sr), out = new Float32Array(n); let prev = 0; for (let i = 0; i < n; i++) { const t = i / sr, w = rand() * 2 - 1; out[i] = (w - prev) * 0.5 * Math.exp(-t * (open ? 22 : 80)); prev = w; } return out; }
function clap(sr, rand) { const n = Math.round(0.2 * sr), out = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr, w = rand() * 2 - 1, e = [0, 0.01, 0.02].reduce((a, o) => a + (t >= o ? Math.exp(-(t - o) * 90) : 0), 0) + 0.5 * Math.exp(-t * 14); out[i] = w * e * 0.5; } return out; }
const tick = (sr) => { const n = Math.round(0.03 * sr), out = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; out[i] = Math.sin(TAU * 2400 * t) * Math.exp(-t * 220); } return out; };
const bell = (freq, sr) => { const n = Math.round(1.6 * sr), out = new Float32Array(n); for (let i = 0; i < n; i++) { const t = i / sr; out[i] = (Math.sin(TAU * freq * t) + 0.4 * Math.sin(TAU * freq * 2.76 * t) * Math.exp(-t * 3) + 0.2 * Math.sin(TAU * freq * 5.4 * t) * Math.exp(-t * 6)) * Math.exp(-t * 2.2); } return out; };

// ---------------------------------------------------------------- melody.wav and its lyrics
// 120 BPM, a bar is 2 s: bar 0 intro, bars 1–4 the verse (Deniz, then Ece), bar 5 an instrumental break, bars 6–9 the
// chorus (both, with a backing line). Each word of the lyrics is the notes it is sung on ([midi, beats]): the lead plays
// them and the lyric files take their times from them.
const BEAT = 0.5, BAR = 2;
const CHORDS = [[57, 60, 64], [57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64]];
const LINES = [
  { bar: 1, who: "v1", words: [["Sabah", [[69, 0.5], [72, 0.5]]], ["ışığı", [[76, 0.5], [74, 0.25], [72, 0.25]]], ["pencerede", [[71, 0.5], [72, 0.5], [69, 0.75]]]] },
  { bar: 2, who: "v1", words: [["kahvem", [[69, 0.5], [72, 0.5]]], ["soğudu,", [[77, 0.5], [76, 0.25], [74, 0.25]]], ["sen", [[72, 0.5]]], ["yoksun", [[72, 0.25], [69, 0.5]]]] },
  { bar: 3, who: "v2", words: [["Buradayım,", [[79, 0.5], [76, 0.5], [72, 0.5]]], ["kapıyı", [[74, 0.5], [76, 0.5]]], ["aç", [[79, 0.75]]]] },
  { bar: 4, who: "v2", words: [["rüzgâr", [[74, 0.5], [71, 0.5]]], ["getirdi", [[74, 0.5], [76, 0.5]]], ["adımı", [[74, 0.5], [71, 0.5], [67, 0.75]]]] },
  { bar: 6, who: "both", words: [["Birlikte", [[72, 0.5], [74, 0.5], [76, 0.5]]], ["söyle,", [[77, 0.5], [76, 0.5]]], ["birlikte", [[74, 0.5], [72, 0.5], [74, 0.25]]]] },
  { bar: 7, who: "both", words: [["şehir", [[76, 0.5], [79, 0.5]]], ["uyansın", [[79, 0.5], [77, 0.25], [76, 0.25]]], ["sesimizle", [[74, 0.5], [76, 0.5], [72, 0.75]]]] },
  { bar: 8, who: "both", words: [["Martılar", [[74, 0.5], [76, 0.5], [74, 0.5]]], ["konar", [[71, 0.5], [74, 0.5]]], ["dizeye", [[79, 0.5], [76, 0.5], [74, 0.25]]]] },
  { bar: 9, who: "both", words: [["gün", [[72, 0.5]]], ["doğsun", [[76, 0.5], [74, 0.5]]], ["içimizde", [[72, 0.5], [71, 0.5], [69, 1.25]]]] },
];
// the backing line: in bar 7 from beat 2, in bar 9 from beat 2.5
const BACKING = [
  { bar: 7, beat: 2, words: [["uyansın,", [[64, 0.25], [67, 0.25], [69, 0.25]]], ["uyansın", [[67, 0.5], [64, 0.5]]]] },
  { bar: 9, beat: 2.5, words: [["içimizde", [[64, 0.5], [62, 0.5], [60, 0.5]]]] },
];
const BREAK = [[69, 0.25], [72, 0.25], [76, 0.25], [81, 0.25], [79, 0.5], [76, 0.5], [74, 0.5], [72, 0.5], [71, 1]];
const SINGERS = { v1: "Deniz", v2: "Ece", both: "Deniz ve Ece", bg: "Koro" };

/** The words of a line with their start and end times (s). */
const timed = (bar, beat, words) => { let b = beat; return words.map(([w, notes]) => { const s = bar * BAR + b * BEAT; for (const [, d] of notes) b += d; return { w, s, e: bar * BAR + b * BEAT }; }); };
const LYRICS = LINES.map((l) => ({ who: l.who, words: timed(l.bar, 0, l.words) }));
const BG = BACKING.map((l) => ({ who: "bg", words: timed(l.bar, l.beat, l.words) }));

function drums(out, sr, rand, bars, bpm, { fill = true, start = 0 } = {}) {
  const beat = 60 / bpm, K = kick(sr), S = snare(sr, rand), H = hat(sr, rand), O = hat(sr, rand, true), C = clap(sr, rand);
  for (let bar = 0; bar < bars; bar++) for (let s16 = 0; s16 < 16; s16++) {
    const t = start + (bar * 4 + s16 / 4) * beat, at = Math.round(t * sr);
    if (s16 === 0 || s16 === 8 || (s16 === 10 && bar % 2 === 1)) mixIn(out, K, at, 0.9);
    if (s16 === 4 || s16 === 12) mixIn(out, S, at, 0.45);
    if (fill && bar % 4 === 3 && s16 >= 13) mixIn(out, S, at, 0.25);
    if (s16 % 2 === 0) mixIn(out, s16 === 14 ? O : H, at, s16 % 4 === 0 ? 0.22 : 0.14);
    if (s16 === 12 && bar % 2 === 1) mixIn(out, C, at, 0.3);
  }
}

function melodyWav() {
  const sr = 22050, len = 21, n = len * sr, rand = rng(7);
  const music = new Float32Array(n), voice = new Float32Array(n);
  CHORDS.forEach((ch, bar) => {
    mixIn(music, pad(ch, BAR, sr), Math.round(bar * BAR * sr), bar === 0 ? 0.7 : 1);
    const root = mtof(ch[0] - 12);
    for (const [b, d] of [[0, 1.5], [1.5, 0.5], [2, 1.5], [3.5, 0.5]]) mixIn(music, bass(b === 3.5 ? root * 1.5 : root, d * BEAT * 0.9, sr), Math.round((bar * BAR + b * BEAT) * sr), 0.55);
  });
  drums(music, sr, rand, 10, 120, { start: 0 });
  const sing = (line, bar, beat, opts, gain) => { let b = beat; for (const [, notes] of line) for (const [m, d] of notes) { mixIn(voice, lead(mtof(m), d * BEAT * 0.92, sr, opts), Math.round((bar * BAR + b * BEAT) * sr), gain); b += d; } };
  for (const l of LINES) {
    if (l.who !== "v2") sing(l.words, l.bar, 0, {}, 0.5);
    if (l.who !== "v1") sing(l.words.map(([w, ns]) => [w, ns.map(([m, d]) => [l.who === "both" ? m - 12 : m, d])]), l.bar, 0, { bright: 1, vib: 6 }, l.who === "both" ? 0.3 : 0.45);
  }
  for (const l of BACKING) sing(l.words, l.bar, l.beat, { vib: 4 }, 0.22);
  { let b = 0; for (const [m, d] of BREAK) { mixIn(voice, pluck(mtof(m), d * BEAT + 0.3, sr, rand), Math.round((5 * BAR + b * BEAT) * sr), 0.5); b += d; } }
  const wet = reverb(voice, sr, { mix: 0.35 });
  for (let i = 0; i < n; i++) music[i] = Math.tanh((music[i] * 0.8 + wet[i]) * 0.9);
  for (let i = 0; i < n; i++) { const t = i / sr; if (t > 20) music[i] *= Math.max(0, 1 - (t - 20)); }
  put("melody.wav", wav(music, sr));
}

// times in the formats
const pad2 = (x, w = 2) => String(x).padStart(w, "0");
const lrcTime = (s) => `${pad2(Math.floor(s / 60))}:${pad2(Math.floor(s % 60))}.${pad2(Math.round((s % 1) * 100) % 100)}`;
const vttTime = (s) => `${pad2(Math.floor(s / 3600))}:${pad2(Math.floor((s % 3600) / 60))}:${pad2(Math.floor(s % 60))}.${pad2(Math.round((s % 1) * 1000) % 1000, 3)}`;
const srtTime = (s) => vttTime(s).replace(".", ",");
const lineEnd = (l) => l.words.at(-1).e;
const text = (l) => l.words.map((w) => w.w).join(" ");

function melodyTexts() {
  // enhanced LRC: [line start] <word start> word …, the duet part as "v1:" / "v2:" ("v1v2:" both), a backing line as [bg: …]
  const tag = { v1: "v1: ", v2: "v2: ", both: "v1v2: " };
  const lrc = ["[ti:Birlikte söyle]", "[ar:March]", "[al:marchjs.com örnekleri]", "[by:tools/gen-media.mjs]", "[length:00:21]", "[00:00.00]"];
  for (const l of LYRICS) {
    lrc.push(`[${lrcTime(l.words[0].s)}]${tag[l.who]}${l.words.map((w) => `<${lrcTime(w.s)}> ${w.w} `).join("")}<${lrcTime(lineEnd(l))}>`);
    const bg = BG.find((b) => b.words[0].s >= l.words[0].s && b.words[0].s < l.words[0].s + BAR);
    if (bg) lrc.push(`[bg: ${bg.words.map((w) => `<${lrcTime(w.s)}> ${w.w} `).join("")}<${lrcTime(lineEnd(bg))}>]`);
    if (l === LYRICS[3]) lrc.push(`[${lrcTime(5 * BAR)}]`); // the instrumental break: an empty line
  }
  lrc.push(`[${lrcTime(10 * BAR)}]`);
  put("melody.lrc", lrc.join("\n") + "\n");
  // SRT: one cue per line, the backing line as its own cue in parentheses
  const all = [...LYRICS, ...BG].sort((a, b) => a.words[0].s - b.words[0].s);
  put("melody.srt", all.map((l, i) => `${i + 1}\n${srtTime(l.words[0].s)} --> ${srtTime(lineEnd(l))}\n${l.who === "bg" ? `(${text(l).replace(/,$/, "")})` : text(l)}\n`).join("\n"));
  // WebVTT: voices and word times (karaoke timestamps); the backing line in its own cue, placed higher
  const vtt = ["WEBVTT", "Kind: captions", "Language: tr", "", "NOTE Birlikte söyle: our own lyrics, music synthesized by tools/gen-media.mjs.", ""];
  all.forEach((l, i) => {
    vtt.push(`${l.who === "bg" ? "bg" : "line"}-${i + 1}`, `${vttTime(l.words[0].s)} --> ${vttTime(lineEnd(l))}${l.who === "bg" ? " line:10%" : ""}`,
      `<v ${SINGERS[l.who]}>${l.words.map((w, j) => (j ? `<${vttTime(w.s)}>` : "") + w.w).join(" ")}`, "");
  });
  put("melody.vtt", vtt.join("\n"));
  const chapters = [["Giriş", 0, 2], ["Kıta", 2, 10], ["Ara", 10, 12], ["Nakarat", 12, 21]];
  put("melody.chapters.vtt", ["WEBVTT", "Kind: chapters", "", ...chapters.flatMap(([t, s, e], i) => [`chapter-${i + 1}`, `${vttTime(s)} --> ${vttTime(e)}`, t, ""])].join("\n"));
}

// ---------------------------------------------------------------- beat.wav and the queue (track-a/b/c)
function beatWav() {
  const sr = 22050, n = 12 * sr, rand = rng(11), out = new Float32Array(n);
  drums(out, sr, rand, 6, 120);
  // a bass pulse on the kicks, so beat-reactive demos have low end
  for (let b = 0; b < 24; b++) mixIn(out, bass(mtof(b % 8 < 6 ? 33 : 36), 0.3, sr), Math.round(b * 0.5 * sr), 0.5);
  for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * 1.1);
  put("beat.wav", wav(out, sr));
}

/** One 20 s piece at 100 BPM (C major, plucked arpeggios over a pad), cut into track-a and track-b at a bar line. */
function tracksAB() {
  const sr = 22050, len = 19.2, n = Math.round(len * sr), rand = rng(21), out = new Float32Array(n), beat = 0.6;
  const prog = [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 53]];
  for (let bar = 0; bar < 8; bar++) {
    const ch = prog[bar % 4], t0 = bar * 4 * beat;
    mixIn(out, pad(ch.map((m) => m + 12), 4 * beat, sr), Math.round(t0 * sr), 0.6);
    mixIn(out, bass(mtof(ch[0] - 12), 3.5 * beat, sr), Math.round(t0 * sr), 0.5);
    const arp = [0, 1, 2, 3, 2, 1, 2, 3];
    arp.forEach((k, i) => mixIn(out, pluck(mtof(ch[k] + 24), 0.9, sr, rand, { decay: 0.995 }), Math.round((t0 + i * beat / 2) * sr), 0.35));
    if (bar >= 2) { mixIn(out, kick(sr), Math.round(t0 * sr), 0.5); mixIn(out, kick(sr), Math.round((t0 + 2 * beat) * sr), 0.5); }
  }
  const wet = reverb(out, sr, { mix: 0.3 });
  for (let i = 0; i < n; i++) { const t = i / sr; wet[i] = Math.tanh(wet[i]) * Math.min(1, t / 0.3) * Math.min(1, (len - t) / 0.8); }
  const cut = Math.round(4 * 4 * beat * sr); // after bar 4: 9.6 s
  put("track-a.wav", wav(wet.subarray(0, cut), sr));
  put("track-b.wav", wav(wet.subarray(cut), sr));
}
/** Another piece (84 BPM, D minor, electric piano, brushed hats): for crossfades from b. */
function trackC() {
  const sr = 22050, beat = 60 / 84, len = 8 * 4 * beat * 0.5 + 0.6, n = Math.round(len * sr), rand = rng(31), out = new Float32Array(n);
  const prog = [[50, 53, 57, 60], [46, 50, 53, 57], [48, 52, 55, 58], [45, 49, 52, 55]];
  for (let bar = 0; bar < 4; bar++) {
    const ch = prog[bar], t0 = bar * 4 * beat;
    for (const [b, d] of [[0, 1.4], [1.5, 0.4], [2, 1.4], [3.5, 0.4]]) for (const m of ch) mixIn(out, epiano(mtof(m + 12), d * beat, sr), Math.round((t0 + b * beat) * sr), 0.18);
    mixIn(out, bass(mtof(ch[0] - 12), 1.8 * beat, sr), Math.round(t0 * sr), 0.5);
    mixIn(out, bass(mtof(ch[0] - 12), 1.5 * beat, sr), Math.round((t0 + 2 * beat) * sr), 0.4);
    for (let s = 0; s < 8; s++) mixIn(out, hat(sr, rand, s % 4 === 2), Math.round((t0 + s * beat / 2 + (s % 2 ? 0.06 : 0)) * sr), 0.12);
    mixIn(out, snare(sr, rand), Math.round((t0 + beat) * sr), 0.2); mixIn(out, snare(sr, rand), Math.round((t0 + 3 * beat) * sr), 0.2);
  }
  const wet = reverb(out, sr, { mix: 0.4, room: 0.82 });
  for (let i = 0; i < n; i++) { const t = i / sr; wet[i] = Math.tanh(wet[i]) * Math.min(1, t / 0.05) * Math.min(1, (len - t) / 1.2); }
  put("track-c.wav", wav(wet, sr));
}

// ---------------------------------------------------------------- speech (formant synthesis from the text's letters)
const VOWELS = { a: [730, 1250, 2500], e: [530, 1840, 2480], i: [300, 2250, 2950], ı: [420, 1550, 2600], o: [500, 900, 2400], ö: [450, 1500, 2350], u: [340, 870, 2300], ü: [300, 1700, 2200], â: [730, 1300, 2500] };
// consonants: [kind, F1, F2, F3]; kinds: n nasal/liquid (voiced, low), f fricative (noise; voiced if v), p plosive
const CONS = { m: ["n", 280, 1100, 2300], n: ["n", 280, 1500, 2500], l: ["n", 360, 1300, 2600], r: ["r", 450, 1300, 1800], y: ["n", 300, 2100, 2900],
  s: ["f", 0, 6000, 0], ş: ["f", 0, 3000, 0], z: ["fv", 0, 5000, 0], f: ["f", 0, 1800, 0], v: ["fv", 0, 1500, 0], h: ["f", 0, 1200, 0], c: ["pv", 0, 2800, 0], ç: ["p", 0, 3000, 0], j: ["fv", 0, 2800, 0],
  p: ["p", 0, 900, 0], t: ["p", 0, 3500, 0], k: ["p", 0, 2000, 0], b: ["pv", 0, 900, 0], d: ["pv", 0, 3000, 0], g: ["pv", 0, 2000, 0], ğ: ["g", 0, 0, 0] };

/** A two-pole band-pass resonator whose centre can move per sample block. */
function resonator(sr) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0 = 0, a1 = 0, a2 = 0;
  return { set(f, bw) { const w = TAU * Math.min(f, sr * 0.45) / sr, al = Math.sin(w) / (2 * (f / bw)), a0 = 1 + al; b0 = al / a0; a1 = (-2 * Math.cos(w)) / a0; a2 = (1 - al) / a0; },
    run(x) { const y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; } };
}

/**
 * Speaks `text` with a voice ({ f0, formant scale, breath }) from `at` seconds into `out`; returns its words with times.
 * Each letter becomes a segment (vowel, nasal, fricative, plosive); commas and full stops are pauses; the pitch falls
 * across a phrase and rises on its stressed (last) syllables, and on a question.
 */
function speak(out, sr, at, text, voice, rand) {
  const segs = [], words = [];
  let t = at;
  for (const raw of text.split(/\s+/)) {
    const w = raw.toLocaleLowerCase("tr"), letters = [...w.replace(/[^a-zçğıöşüâ]/g, "")], ws = t;
    letters.forEach((ch, i) => {
      if (VOWELS[ch]) { const last = !letters.slice(i + 1).some((c) => VOWELS[c]); const d = (last ? 0.15 : 0.1) * voice.rate; segs.push({ k: "v", f: VOWELS[ch], s: t, d, accent: last ? 1 : 0 }); t += d; }
      else if (CONS[ch]) { const [k, f1, f2, f3] = CONS[ch]; const d = (k === "p" || k === "pv" ? 0.07 : k === "r" ? 0.04 : 0.065) * voice.rate; segs.push({ k, f: [f1, f2, f3], s: t, d }); t += d; }
    });
    words.push({ w: raw, s: +ws.toFixed(3), e: +t.toFixed(3) });
    t += /[.!?]$/.test(raw) ? 0.45 : /[,;:]$/.test(raw) ? 0.25 : 0.04;
  }
  const end = t;
  // the voiced source: a band-limited sawtooth (glottal pulses) with jitter, plus breath noise
  const R = [resonator(sr), resonator(sr), resonator(sr)];
  const s0 = Math.round(at * sr), s1 = Math.min(out.length, Math.round(end * sr));
  let ph = 0, fr = [500, 1500, 2500], amp = 0, nz = 0, prev = 0;
  for (let i = s0; i < s1; i++) {
    const time = i / sr, seg = segs.find((g) => time >= g.s && time < g.s + g.d);
    const q = text.trim().endsWith("?");
    const pos = (time - at) / Math.max(0.1, end - at);
    let f0 = voice.f0 * (1.08 - 0.2 * pos) * (1 + 0.012 * Math.sin(TAU * 5 * time));
    if (seg?.accent) f0 *= 1.08; if (q && pos > 0.8) f0 *= 1 + (pos - 0.8) * 1.5;
    let target = 0, noise = 0, tf = fr;
    if (seg) {
      const u = (time - seg.s) / seg.d;
      if (seg.k === "v") { target = Math.sin(Math.PI * Math.min(1, u * 1.3)) ** 0.5; tf = seg.f; }
      else if (seg.k === "n" || seg.k === "r") { target = seg.k === "r" ? (u > 0.3 && u < 0.6 ? 0.15 : 0.5) : 0.45; tf = seg.f; }
      else if (seg.k === "g") { target = 0.3; }
      else if (seg.k === "f" || seg.k === "fv") { noise = 0.5 * Math.sin(Math.PI * u); target = seg.k === "fv" ? 0.25 : 0; nz = seg.f[1]; }
      else { const burst = u > 0.65; noise = burst ? 0.8 * (1 - (u - 0.65) / 0.35) : 0; target = seg.k === "pv" && !burst ? 0.12 : 0; nz = seg.f[1]; }
    }
    amp += (target - amp) * 0.006;
    for (let k = 0; k < 3; k++) fr[k] += ((tf[k] || fr[k]) * voice.scale - fr[k]) * 0.004;
    if (i % 32 === 0) R.forEach((r, k) => r.set(fr[k], [90, 110, 160][k] * voice.scale));
    ph += f0 / sr; if (ph >= 1) ph -= 1;
    const saw = 2 * ph - 1, w = rand() * 2 - 1;
    const src = saw * amp + w * voice.breath * amp;
    let v = R[0].run(src) * 1.0 + R[1].run(src) * 0.6 + R[2].run(src) * 0.3;
    // fricatives and bursts: noise, high-passed more the higher their colour
    const hp = w - prev * (nz > 3500 ? 0.95 : nz > 2000 ? 0.7 : 0.3); prev = w;
    v += hp * noise * 0.12;
    out[i] += v;
  }
  return { words, end };
}

function speechFile(name, sr, parts, len) {
  const rand = rng(name.length * 97), out = new Float32Array(Math.round(len * sr)), cues = [];
  for (const p of parts) { const { words, end } = speak(out, sr, p.at, p.text, p.voice, rand); cues.push({ who: p.who, s: p.at, e: end, words }); }
  // soft low-pass and a light room
  let lp = 0; for (let i = 0; i < out.length; i++) { lp += (out[i] - lp) * 0.6; out[i] = lp; }
  put(`${name}.wav`, wav(reverb(out, sr, { mix: 0.08, room: 0.5 }), sr));
  const vtt = ["WEBVTT", "Kind: subtitles", "Language: tr", "", `NOTE ${name}: synthesized speech (tools/gen-media.mjs); the word times are the synthesized ones.`, ""];
  cues.forEach((c, i) => vtt.push(`${i + 1}`, `${vttTime(c.s)} --> ${vttTime(c.e)}`, `<v ${c.who}>${c.words.map((w, j) => (j ? `<${vttTime(w.s)}>` : "") + w.w).join(" ")}`, ""));
  put(`${name}.vtt`, vtt.join("\n"));
  return cues;
}

const AYSE = { f0: 205, scale: 1.15, breath: 0.06, rate: 1 }, MERT = { f0: 112, scale: 0.98, breath: 0.03, rate: 1.05 };
const SELIN = { f0: 232, scale: 1.2, breath: 0.12, rate: 0.95 }, KAAN = { f0: 96, scale: 0.9, breath: 0.02, rate: 1.1 };
function speech() {
  const p1 = speechFile("podcast-1", 16000, [
    { who: "Ayşe", voice: AYSE, at: 0.4, text: "Merhaba, bugün sesin rengini konuşuyoruz." },
    { who: "Mert", voice: MERT, at: 5.75, text: "Her ses bir dalga, her dalga bir renk." },
  ], 10);
  const p2 = speechFile("podcast-2", 16000, [
    { who: "Kaan", voice: KAAN, at: 0.3, text: "Yeni bölümde şehrin seslerini dinliyoruz." },
    { who: "Selin", voice: SELIN, at: 5.8, text: "Martılar, vapurlar ve uzakta bir zil." },
  ], 10);
  const v = speechFile("voice", 16000, [{ who: "Ayşe", voice: { ...AYSE, rate: 0.95 }, at: 0.3, text: "Selam, yola çıktım. Beş dakikaya oradayım, bekle beni!" }], 6);
  return { p1, p2, v };
}

// ---------------------------------------------------------------- covers (SVG; the JPEG copies come from the browser)
const COVERS = [
  // warm dusk: a sun over layered hills
  `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a45"/><stop offset=".55" stop-color="#ffb36b"/><stop offset="1" stop-color="#5b2a86"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)"/><circle cx="256" cy="250" r="110" fill="#ffe2a8" opacity=".9"/><path d="M0 360c90-50 160-40 256 0s170 40 256-10v162H0z" fill="#7a3b8f" opacity=".85"/><path d="M0 420c110-40 190-20 280 10s160 20 232-10v92H0z" fill="#3b1f5c"/>`,
  // blue waves
  `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b3d91"/><stop offset="1" stop-color="#27c4d9"/></linearGradient></defs><rect width="512" height="512" fill="url(#g)"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M-20 ${150 + i * 60}c80-40 160-40 240 0s160 40 240 0 120-30 80-20" fill="none" stroke="#fff" stroke-width="${10 - i}" opacity="${0.15 + i * 0.1}"/>`).join("")}`,
  // green geometry
  `<rect width="512" height="512" fill="#0f3d2e"/>${[[0, 0, 256, "#1f8a5b"], [256, 0, 256, "#2fbf71"], [0, 256, 256, "#a7e8bd"], [256, 256, 256, "#145c3f"]].map(([x, y, s, c], i) => `<path d="M${x} ${y + s}L${x + s / 2} ${y}L${x + s} ${y + s}z" fill="${c}" opacity="${0.7 + i * 0.07}"/>`).join("")}<circle cx="380" cy="132" r="56" fill="#f4d35e"/>`,
  // purple and pink rings
  `<defs><radialGradient id="g" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#ff5fa2"/><stop offset="1" stop-color="#2a0f4f"/></radialGradient></defs><rect width="512" height="512" fill="url(#g)"/>${[200, 160, 120, 80, 40].map((r, i) => `<circle cx="256" cy="256" r="${r}" fill="none" stroke="${i % 2 ? "#ffd6e8" : "#b388ff"}" stroke-width="14" opacity=".75"/>`).join("")}<circle cx="256" cy="256" r="12" fill="#fff"/>`,
];
const coverSvg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${body}</svg>\n`;
function covers() { COVERS.forEach((b, i) => put(`cover-${i + 1}.svg`, coverSvg(b))); }

// ---------------------------------------------------------------- the video (headless browser)
const VIDEO_SECONDS = 12;
const VIDEO_CUES = [
  [0.5, 3.5, "Gün doğuyor; saat dokuzu gösteriyor.", "The sun comes up; the clock shows nine."],
  [4.2, 7.6, "Öğle: daireler gökyüzünde dönüyor.", "Noon: the circles turn across the sky."],
  [8.2, 11.6, "Gece: yıldızlar yanıyor, saat işlemeye devam ediyor.", "Night: the stars light up, the clock keeps ticking."],
];
function videoTexts() {
  for (const [lang, k] of [["tr", 2], ["en", 3]]) put(`video.${lang}.vtt`, ["WEBVTT", "Kind: subtitles", `Language: ${lang}`, "", ...VIDEO_CUES.flatMap((c, i) => [`${i + 1}`, `${vttTime(c[0])} --> ${vttTime(c[1])}`, c[k], ""]),
    `${VIDEO_CUES.length + 1}`, `${vttTime(0)} --> ${vttTime(VIDEO_SECONDS)} line:5% align:start`, lang === "tr" ? "[saat tıkırtısı]" : "[clock ticking]", ""].join("\n"));
  put("video.chapters.vtt", ["WEBVTT", "Kind: chapters", "", ...[["Gün doğumu", 0, 4], ["Öğle", 4, 8], ["Gece", 8, 12]].flatMap(([t, s, e], i) => [`chapter-${i + 1}`, `${vttTime(s)} --> ${vttTime(e)}`, t, ""])].join("\n"));
  const W = 160, H = 90, COLS = 4;
  put("video-thumbs.vtt", ["WEBVTT", "", ...Array.from({ length: VIDEO_SECONDS }, (_, i) => [`${vttTime(i)} --> ${vttTime(i + 1)}`, `video-thumbs.jpg#xywh=${(i % COLS) * W},${Math.floor(i / COLS) * H},${W},${H}`, ""]).flat()].join("\n"));
}
/** The video's soundtrack (48 kHz for Opus): a chord per scene, a tick every second, a bell at each scene change. */
function soundtrack() {
  const sr = 48000, n = VIDEO_SECONDS * sr, out = new Float32Array(n);
  [[57, 60, 64], [53, 57, 60, 64], [50, 53, 57, 60]].forEach((ch, i) => mixIn(out, pad(ch, 4, sr), Math.round(i * 4 * sr), 0.5));
  for (let s = 0; s < VIDEO_SECONDS; s++) mixIn(out, tick(sr), Math.round(s * sr), 0.5);
  [0, 4, 8].forEach((s, i) => mixIn(out, bell(mtof([81, 79, 76][i]), sr), Math.round(s * sr), 0.25));
  const w = reverb(out, sr, { mix: 0.3 });
  let peak = 0;
  for (let i = 0; i < n; i++) { w[i] = Math.tanh(w[i]) * Math.min(1, (n - i) / (0.4 * sr)); peak = Math.max(peak, Math.abs(w[i])); }
  for (let i = 0; i < n; i++) w[i] *= 0.89 / peak;
  return w;
}

/** The scene, as page code: draw(g, w, h, t) is a pure function of time (the sprite reuses it). */
const SCENE = String.raw`
const SKY = [["#ff9a5a", "#ffd59e"], ["#2f80ed", "#a8e0ff"], ["#141a3d", "#4b2a7a"]];
const mixc = (a, b, k) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)); const x = p(a), y = p(b); return "rgb(" + x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(",") + ")"; };
const stars = Array.from({ length: 60 }, (_, i) => [((i * 97) % 640) / 640, ((i * 53) % 220) / 360, 0.6 + ((i * 31) % 10) / 10]);
function draw(g, w, h, t) {
  const sc = Math.min(2, Math.floor(t / 4)), k = Math.max(0, Math.min(1, (t - sc * 4 - 3.5) / 0.5)), nx = Math.min(2, sc + 1);
  const top = mixc(SKY[sc][0], SKY[nx][0], k), bot = mixc(SKY[sc][1], SKY[nx][1], k);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const night = sc === 2 ? Math.min(1, (t - 8) / 0.8) : sc === 1 && k > 0 ? k : 0;
  for (const [x, y, r] of stars) { g.globalAlpha = night * (0.5 + 0.5 * Math.sin(t * 3 + x * 40)); g.fillStyle = "#fff"; g.beginPath(); g.arc(x * w, y * h, r * w / 640, 0, 7); g.fill(); }
  g.globalAlpha = 1;
  const sx = w * (0.1 + 0.8 * (t / 12)), sy = h * (0.55 - 0.35 * Math.sin(Math.PI * (t / 12)));
  g.fillStyle = sc === 2 ? "#f4f1de" : "#fff3c4"; g.beginPath(); g.arc(sx, sy, h * 0.09, 0, 7); g.fill();
  const cols = ["#ff7a45", "#2f80ed", "#2fbf71", "#b388ff", "#ff5fa2"];
  cols.forEach((c, i) => { const a = t * (0.6 + i * 0.15) + i * 1.3; g.globalAlpha = 0.55; g.fillStyle = c; g.beginPath(); g.arc(w * 0.42 + Math.cos(a) * w * (0.12 + i * 0.035), h * 0.45 + Math.sin(a) * h * (0.12 + i * 0.03), h * (0.05 + i * 0.012), 0, 7); g.fill(); });
  g.globalAlpha = 1;
  g.fillStyle = "rgba(0,0,0,.22)"; g.beginPath(); g.moveTo(0, h * 0.78); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.78 + Math.sin(x / 50 + t) * 6); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  const cx = w * 0.85, cy = h * 0.22, r = h * 0.13, sec = Math.floor(t) + Math.min(1, (t % 1) / 0.12);
  g.fillStyle = "rgba(255,255,255,.92)"; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = "#1d2433"; g.lineWidth = 2; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * Math.PI; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.82, cy - Math.cos(a) * r * 0.82); g.lineTo(cx + Math.sin(a) * r * 0.95, cy - Math.cos(a) * r * 0.95); g.stroke(); }
  const hand = (a, len, wid, col) => { g.strokeStyle = col; g.lineWidth = wid; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); g.stroke(); };
  hand(-Math.PI / 2 + t / 720 * 2 * Math.PI, r * 0.5, 4, "#1d2433"); hand(t / 60 * 2 * Math.PI, r * 0.75, 3, "#1d2433"); hand(sec / 12 * 2 * Math.PI, r * 0.85, 1.5, "#e5484d");
  g.fillStyle = "#fff"; g.font = "600 " + Math.round(h * 0.05) + "px 'Segoe UI', system-ui, sans-serif"; g.textAlign = "center"; g.fillText("09:00:" + String(Math.floor(t)).padStart(2, "0"), cx, cy + r + h * 0.07);
  g.textAlign = "left"; g.font = "600 " + Math.round(h * 0.055) + "px 'Segoe UI', system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.95)";
  g.fillText((sc + 1) + " · " + ["Gün doğumu", "Öğle", "Gece"][sc], w * 0.04, h * 0.1);
  g.textAlign = "center"; g.font = "800 " + Math.round(h * 0.11) + "px 'Segoe UI', system-ui, sans-serif"; g.fillStyle = "rgba(255,255,255,.96)"; g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 8;
  g.fillText("M A R C H", w / 2, h * 0.93); g.shadowBlur = 0;
}`;

async function video() {
  let openHeadless;
  try { ({ openHeadless } = await import("./lib/headless.mjs")); } catch { console.warn("video: tools/lib/headless.mjs missing, skipped"); return; }
  // WebCodecs needs a secure context: a blank page from 127.0.0.1
  const server = createServer((_, res) => { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end("<!doctype html><title>gen-media</title>"); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const b = await openHeadless({ base: `http://127.0.0.1:${server.address().port}` });
  try {
    await b.send("Page.navigate", { url: `${b.base}/` }); await new Promise((r) => setTimeout(r, 800));
    const pcm = soundtrack(), i16 = Buffer.alloc(pcm.length * 2);
    for (let i = 0; i < pcm.length; i++) i16.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(pcm[i] * 32767))), i * 2);
    const svgs = COVERS.map(coverSvg);
    // every frame drawn at its own time and encoded (VP9, a key frame each second), the soundtrack encoded to Opus
    const expr = `(async () => { ${SCENE}
      const W = 640, H = 360, FPS = 30, SEC = ${VIDEO_SECONDS};
      const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
      const grab = (ch) => { const u8 = new Uint8Array(ch.byteLength); ch.copyTo(u8); return b64(u8); };
      const video = [], audio = []; let opusHead = null, err = null;
      const c = new OffscreenCanvas(W, H), g = c.getContext("2d");
      const ve = new VideoEncoder({ output: (ch) => video.push([ch.timestamp, ch.type === "key", grab(ch)]), error: (e) => (err = String(e)) });
      ve.configure({ codec: "vp09.00.10.08", width: W, height: H, bitrate: 200000, framerate: FPS });
      for (let i = 0; i < SEC * FPS; i++) { draw(g, W, H, i / FPS); const f = new VideoFrame(c, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); ve.encode(f, { keyFrame: i % FPS === 0 }); f.close(); }
      await ve.flush();
      const ae = new AudioEncoder({ output: (ch, meta) => { if (meta?.decoderConfig?.description && !opusHead) opusHead = b64(new Uint8Array(meta.decoderConfig.description)); audio.push([ch.timestamp, true, grab(ch)]); }, error: (e) => (err = String(e)) });
      ae.configure({ codec: "opus", sampleRate: 48000, numberOfChannels: 1, bitrate: 40000 });
      const bin = atob(${JSON.stringify(i16.toString("base64"))}), n = bin.length / 2, f32 = new Float32Array(n);
      for (let i = 0; i < n; i++) { const v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); f32[i] = (v > 32767 ? v - 65536 : v) / 32768; }
      for (let at = 0; at < n; at += 4800) { const part = f32.slice(at, Math.min(n, at + 4800)); ae.encode(new AudioData({ format: "f32", sampleRate: 48000, numberOfFrames: part.length, numberOfChannels: 1, timestamp: Math.round(at / 48 * 1000), data: part })); }
      await ae.flush();
      const sp = new OffscreenCanvas(640, 270), sg = sp.getContext("2d"), one = new OffscreenCanvas(W, H), og = one.getContext("2d");
      for (let i = 0; i < SEC; i++) { draw(og, W, H, i + 0.5); sg.drawImage(one, (i % 4) * 160, Math.floor(i / 4) * 90, 160, 90); }
      const jpeg = async (cv, q) => b64(new Uint8Array(await (await cv.convertToBlob({ type: "image/jpeg", quality: q })).arrayBuffer()));
      const sprite = await jpeg(sp, 0.72);
      const covers = [];
      for (const s of ${JSON.stringify(svgs)}) {
        const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); await img.decode();
        const cc = new OffscreenCanvas(400, 400); cc.getContext("2d").drawImage(img, 0, 0, 400, 400); covers.push(await jpeg(cc, 0.82));
      }
      return { video, audio, opusHead, sprite, covers, err };
    })()`;
    const r = await b.ev(expr, 180000);
    if (!r?.video?.length || r.err) { console.warn("video: encoding failed", r?.err, b.errs); return; }
    const dec = (list) => list.map(([t, key, d]) => ({ t: t / 1000, key, data: Buffer.from(d, "base64") }));
    put("video.webm", webm({ width: 640, height: 360, seconds: VIDEO_SECONDS, video: dec(r.video), audio: dec(r.audio), opusHead: r.opusHead ? Buffer.from(r.opusHead, "base64") : null }));
    put("video-thumbs.jpg", Buffer.from(r.sprite, "base64"));
    r.covers.forEach((c, i) => put(`cover-${i + 1}.jpg`, Buffer.from(c, "base64")));
  } finally { await b.close(); server.close(); }
}

// ---------------------------------------------------------------- a small WebM (Matroska) muxer
// EBML: an element is its id, its size (a variable-length integer) and its body.
const vsize = (n) => { let len = 1; while (n >= 2 ** (7 * len) - 1) len++; const b = Buffer.alloc(len); let v = n; for (let i = len - 1; i >= 0; i--) { b[i] = v % 256; v = Math.floor(v / 256); } b[0] |= 0x80 >> (len - 1); return b; };
const el = (id, ...body) => { const data = Buffer.concat(body.map((x) => (Buffer.isBuffer(x) ? x : Buffer.from(x)))); return Buffer.concat([Buffer.from(id, "hex"), vsize(data.length), data]); };
const uint = (id, n, width = 0) => { let len = width || 1; while (!width && n >= 2 ** (8 * len)) len++; const b = Buffer.alloc(len); let v = n; for (let i = len - 1; i >= 0; i--) { b[i] = v % 256; v = Math.floor(v / 256); } return el(id, b); };
const float = (id, x) => { const b = Buffer.alloc(8); b.writeDoubleBE(x); return el(id, b); };
const str = (id, s) => el(id, Buffer.from(s, "utf8"));

/** One VP9 track and one Opus track in WebM, a cluster per video key frame, with Duration and Cues (seekable). */
function webm({ width, height, seconds, video, audio, opusHead }) {
  // OpusHead (RFC 7845) when the encoder gave none: version 1, mono, 312 samples pre-skip, 48 kHz
  const head = opusHead ?? Buffer.from([0x4f, 0x70, 0x75, 0x73, 0x48, 0x65, 0x61, 0x64, 1, 1, 0x38, 0x01, 0x80, 0xbb, 0, 0, 0, 0, 0]);
  const preSkip = head.readUInt16LE(10);
  const header = el("1a45dfa3", uint("4286", 1), uint("42f7", 1), uint("42f2", 4), uint("42f3", 8), str("4282", "webm"), uint("4287", 4), uint("4285", 2));
  const info = el("1549a966", uint("2ad7b1", 1000000), str("4d80", "tools/gen-media.mjs"), str("5741", "tools/gen-media.mjs"), float("4489", seconds * 1000));
  const tracks = el("1654ae6b",
    el("ae", uint("d7", 1), uint("73c5", 1), uint("83", 1), str("86", "V_VP9"), el("e0", uint("b0", width), uint("ba", height))),
    ...(audio.length ? [el("ae", uint("d7", 2), uint("73c5", 2), uint("83", 2), str("86", "A_OPUS"), el("63a2", head), uint("56aa", Math.round(preSkip / 48000 * 1e9)), uint("56bb", 80000000), el("e1", float("b5", 48000), uint("9f", 1)))] : []));
  // clusters: from each video key frame to the next, audio blocks of that span interleaved by time
  const keys = video.filter((f) => f.key).map((f) => f.t);
  const clusters = keys.map((t0, i) => {
    const t1 = keys[i + 1] ?? Infinity, inSpan = (f) => f.t >= t0 && f.t < t1;
    const blocks = [...video.filter(inSpan).map((f) => ({ ...f, track: 1 })), ...audio.filter((f) => (i === 0 ? f.t < t1 : inSpan(f))).map((f) => ({ ...f, track: 2 }))].sort((a, b) => a.t - b.t || a.track - b.track);
    const tc = Math.round(t0);
    return { tc, data: el("1f43b675", uint("e7", tc), ...blocks.map((f) => { const h = Buffer.alloc(4); h[0] = 0x80 | f.track; h.writeInt16BE(Math.round(f.t) - tc, 1); h[3] = f.key ? 0x80 : 0; return el("a3", h, f.data); })) };
  });
  // Cues before the clusters, with 8-byte positions (so their own size does not depend on the positions)
  const cuesOf = (pos) => el("1c53bb6b", ...clusters.map((c, i) => el("bb", uint("b3", c.tc), el("b7", uint("f7", 1), uint("f1", pos[i], 8)))));
  const before = info.length + tracks.length + cuesOf(clusters.map(() => 0)).length;
  const pos = []; let at = before; for (const c of clusters) { pos.push(at); at += c.data.length; }
  return Buffer.concat([header, el("18538067", info, tracks, cuesOf(pos), ...clusters.map((c) => c.data))]);
}

// ---------------------------------------------------------------- run
melodyWav(); melodyTexts(); beatWav(); tracksAB(); trackC(); speech(); covers(); videoTexts();
if (!process.argv.includes("--no-video")) await video();
let total = 0;
for (const f of written) { const n = statSync(join(OUT, f)).size; total += n; console.log(`  ${f.padEnd(22)} ${(n / 1024).toFixed(1).padStart(7)} KB`); }
console.log(`✔ public/media: ${written.length} files, ${(total / 1024 / 1024).toFixed(2)} MB`);

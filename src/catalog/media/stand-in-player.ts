// A tiny stand-in player for the audio / video control cards (VolumeControl, SpeedControl, JogWheel): the
// MediaPlayer shape over signals, time running on the motion clock while it "plays". No <audio> element: the cards
// show the controls themselves; the real mediaPlayer() (march/av) drives an element the same way.
import { signal, getOwner, onCleanup } from "march";
import { onFrame } from "march/motion";

export function standInPlayer(duration = 21, start = 0) {
  const time = signal(start), playing = signal(false), volume = signal(0.8), muted = signal(false), rate = signal(1), preservePitch = signal(true);
  let stop: (() => void) | null = null;
  const run = (on: boolean): void => {
    playing.set(on);
    stop?.(); stop = null;
    if (on) stop = onFrame((_t, dt) => { let x = time.peek() + (dt / 1000) * rate.peek(); if (x >= duration) x -= duration; time.set(x); });
  };
  const clamp = (s: number): number => Math.max(0, Math.min(duration, s));
  const p = {
    element: () => null, playing, waiting: () => false, ended: () => false, time, duration: () => duration, live: () => false, buffered: () => [],
    volume, muted, rate, preservePitch, loop: () => null, error: () => null, item: () => null, chapters: () => [],
    play: async () => run(true), pause: () => run(false), toggle: async () => run(!playing.peek()),
    seek: (s: number) => time.set(clamp(s)), skip: (d: number) => time.set(clamp(time.peek() + d)),
    setVolume: (v: number) => volume.set(v), setMuted: (m: boolean) => muted.set(m), setRate: (r: number) => rate.set(r), setPreservePitch: (on: boolean) => preservePitch.set(on),
    setLoop: () => {}, load: () => {}, attach: () => {}, on: () => () => {}, dispose: () => run(false),
  };
  if (getOwner()) onCleanup(() => p.dispose());
  return p;
}

/** "1:23" */
export const clock = (s: number): string => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// The studio cards' sound: one of march/afx's synthesized demo sounds (no file, no borrowed music) played through an
// effect chain that follows a JSON list (effectChain). The AudioContext waits for the first press of Play (browsers
// start sound only after a gesture); the chain is made with the card, so it is disposed with it.
import { signal, onCleanup } from "march";
import { effectChain, type AudioEffect, type EffectChain } from "march/afx";
import { demoSound, type DemoSound, type DemoSoundKind } from "march/afx/demo";

export interface StudioSound {
  playing: () => boolean;
  toggle: () => void;
  /** The running chain (its gain reduction feeds EffectChain's meters); null before the first Play. */
  chain: () => EffectChain | null;
}

export function studioSound(effects: () => readonly AudioEffect[], kind: () => DemoSoundKind = () => "music"): StudioSound {
  const playing = signal(false), chain = signal<EffectChain | null>(null);
  const Ctx = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
  const ctx = Ctx ? new Ctx() : null;
  // made now (inside the card), suspended until Play: it follows `effects` and goes away with the card
  if (ctx) chain.set(effectChain(ctx, { output: ctx.destination, effects }));
  let sound: DemoSound | null = null;
  const stop = (): void => { sound?.stop(); sound?.output.disconnect(); sound = null; playing.set(false); };
  const start = (): void => {
    const c = chain.peek();
    if (!ctx || !c) return;
    void ctx.resume();
    sound = demoSound(ctx, kind(), { loop: true });
    sound.output.connect(c.input);
    sound.start();
    playing.set(true);
  };
  onCleanup(() => { stop(); chain.peek()?.dispose(); void ctx?.close(); });
  return { playing, toggle: () => (playing.peek() ? stop() : start()), chain };
}

// The topics of /animation (one page each, /animation/<slug>): titles, one-line descriptions, groups. The section page loads
// only this file; src/topics.ts gathers every section for the menu, MarchIDE and the start-up titles.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "engine", title: "Animasyon motoru", desc: "Global denetim, tek motor (DOM, canvas, WebGL), keyframe galerisi, zaman çizelgesi ve eğri editörleri, 200 öğe stagger: her biri canlı ve kodu yanında.", group: "Motor" },
  { slug: "keyframes-css", title: "Keyframe'ler → tek CSS dosyası", desc: "keyframesCss() (ya da tools/gen-motion-css.js) kayıtlardan @keyframes ve .m-anim-* sınıfları üretir;…", group: "Motor" },
];

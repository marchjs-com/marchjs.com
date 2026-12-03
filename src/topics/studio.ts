// The topics of /studio (one page each, /studio/<slug>): video and audio editing on march/vfx and march/afx: effect
// chains, the panel of one effect, filtered video. The media-studio family (timeline, mixer) joins this section.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "effect-chain", title: "Efekt zinciri", name: "EffectChain", desc: "Ses efektleri ya da video süzgeçleri sırayla: sürükle, kapat, kuru/ıslak, hazır ayarlar, A/B.", group: "Efektler" },
  { slug: "effect-panel", title: "Efekt paneli", name: "EffectPanel", desc: "Bir efektin denetimleri tanımından kurulur: kaydırıcı, seçim, anahtar, renk; çift tıkla sıfırla.", group: "Efektler" },
  { slug: "video-fx", title: "Süzgeçli video", name: "VideoFx", desc: "Video ya da kamera, GPU'da canlı süzgeçler: önce/sonra, ışığa duyarlılık koruması.", group: "Video" },
];

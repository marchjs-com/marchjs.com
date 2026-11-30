// The topics of /motion (one page each, /motion/<slug>): titles, one-line descriptions, groups. The section page loads
// only this file; src/topics.ts gathers every section for the menu, MarchIDE and the start-up titles.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "basics", title: "Hareketin temelleri", desc: "Yay ve tween, hareketli sayılar, FLIP listeler, zaman çizelgesi, jestler, spot ışığı ve kayınca belirme: her biri canlı ve kodu yanında.", group: "Temeller" },
  { slug: "svg", title: "SVG animasyonları", desc: "Yol çizimi, şekil morph, yol boyunca, kırpma, SVG filtreleri.", group: "Kütüphane" },
  { slug: "morph", title: "Morph", desc: "Düğme → diyalog, kart → sayfa, paylaşılan öğe, ikon ve şekil morph.", group: "Kütüphane" },
  { slug: "pages", title: "Sayfa geçişi efektleri", desc: "Daire, silme, yığın, küp, çevir, perde, panjur, piksel, morph.", group: "Kütüphane" },
  { slug: "micro", title: "Mikro etkileşimler", desc: "Dalga, mıknatıs, eğim ve katman parallax, yaylı basma, durum morph.", group: "Kütüphane" },
  { slug: "scroll", title: "Kaydırma animasyonları", desc: "Kaydırma zaman çizelgesi, parallax katmanları, yapışkan sahne, ilerleme.", group: "Kütüphane" },
  { slug: "lists", title: "Liste animasyonları", desc: "Ekle / kaldır / sırala FLIP, çıkış kopyası, sırayla giriş.", group: "Kütüphane" },
];

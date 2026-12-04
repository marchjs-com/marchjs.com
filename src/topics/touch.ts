// The topics of /touch (one page each, /touch/<slug>): phone and touch patterns on march/touch — swipe actions on
// rows, one-handed mode and animated gesture hints (the haptic behavior is on /api › march/behaviors/haptic).
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "swipe-actions", title: "Kaydırınca eylemler", name: "SwipeActions", desc: "Satır kayınca baştan ve sondan eylemler; tam kaydırma en dıştakini çalıştırır, titreşimle.", group: "Satırlar" },
  { slug: "one-handed", title: "Tek el kipi", name: "OneHanded", desc: "Uygulama başparmağın erişimine iner: kenardan kaydırma, çift dokunma ya da düğmeyle; başparmak haritası.", group: "Erişim" },
  { slug: "gesture-hint", title: "Hareket ipucu", name: "GestureHint", desc: "Canlandırılmış bir parmak hareketi gösterir: dokun, basılı tut, kaydır, kıstır, sürükle.", group: "Yönlendirme" },
];

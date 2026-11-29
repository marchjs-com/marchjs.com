// The topics of /themes (one page each, /themes/<slug>): titles, one-line descriptions, groups. The section page loads
// only this file; src/topics.ts gathers every section for the menu, MarchIDE and the start-up titles.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "presets", title: "Hazır temalar", desc: "Her kart kendi temasıyla çizildi (data-m-theme kapsamı).", group: "Temalar" },
  { slug: "theme-menu", title: "Tema menüsü", name: "ThemeMenu", desc: "Karmaşık bileşen: açık / koyu / sistem, renk teması ve vurgu rengi tek açılır menüde; bölümler ThemePicker…", group: "Temalar" },
  { slug: "theme-editor", title: "Kendi temanı yaz", name: "ThemeEditor", desc: "Renkleri, yazı tiplerini ve yarıçapı seç; temanı dışa aktar.", group: "Temalar" },
  { slug: "tokens", title: "Tasarım tokenları", desc: "Marka renkleri, renk tokenları, kategorik palet, yazı ölçeği, yarıçap ve yükselti: her biri canlı ve kodu yanında.", group: "Tokenlar" },
];

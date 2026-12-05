// Showcase pages: path and title only (start-up needs them for the breadcrumb and the document title). Descriptions,
// groups, icons and the menu group order live in nav-meta.ts (the menu manifest), which only the side menu (on first
// idle) and the home page load.
import { TOPIC_ROWS } from "./topic-titles.gen.ts";

export interface PageInfo { path: string; title: string; /** The page this one is listed under in the menu. */ parent?: string; desc?: string; /** March name of the component(s) on the page (topics.ts). */ name?: string }
export const PAGES: PageInfo[] = [
  { path: "/", title: "Merhaba" },
  { path: "/start", title: "İlk Adımlar" },
  { path: "/language", title: "March dili" },
  { path: "/api", title: "API" },
  { path: "/themes", title: "Temalar ve tokenlar" },
  { path: "/icons", title: "İkonlar" },
  { path: "/buttons", title: "Düğmeler ve rozetler" },
  { path: "/text", title: "Metin ve ipuçları" },
  { path: "/forms", title: "Formlar" },
  { path: "/entry", title: "Veri girişi" },
  { path: "/editors", title: "Editörler" },
  { path: "/data", title: "Veri" },
  { path: "/big-data", title: "Büyük veri" },
  { path: "/charts", title: "Grafikler" },
  { path: "/location", title: "Konum ve harita" },
  { path: "/time", title: "Zaman ve rezervasyon" },
  { path: "/app", title: "Uygulama ve asistan" },
  { path: "/overlays", title: "Pencereler ve bildirimler" },
  { path: "/feedback", title: "Durumlar" },
  { path: "/motion", title: "Hareket ve efektler" },
  { path: "/animation", title: "Animasyon motoru" },
  { path: "/text-motion", title: "Metin animasyonları" },
  { path: "/transitions", title: "Sayfa geçişleri" },
  { path: "/speed", title: "Hız" },
  { path: "/bench", title: "Hız: karşılaştırma" },
  { path: "/messaging", title: "Haberleşme" },
  { path: "/network", title: "Ağ ve hatalar" },
  { path: "/layout", title: "Yerleşim" },
  { path: "/navigation", title: "Gezinme" },
  { path: "/touch", title: "Dokunmatik ve mobil" },
  { path: "/reading", title: "Okuma ve öğretim" },
  { path: "/social", title: "Sosyal" },
  { path: "/overlay", title: "Overlay" },
  { path: "/player", title: "Oynatıcı ve altyazı" },
  { path: "/video", title: "Video deneyimleri" },
  { path: "/capture", title: "Kamera ve yayın" },
  { path: "/studio", title: "Stüdyo" },
  { path: "/media-tools", title: "Medya kitaplığı ve araçları" },
  { path: "/managers", title: "Yöneticiler" },
  { path: "/web", title: "Web bileşenleri" },
  { path: "/sites", title: "Örnek uygulamalar" },
  { path: "/managers-data", title: "Yöneticiler: veri ve durum" },
  { path: "/managers-ops", title: "Yöneticiler: bayrak, günlük, performans" },
  { path: "/seo", title: "SEO" },
  { path: "/managers-a11y", title: "Yöneticiler: erişilebilirlik" },
  { path: "/managers-env", title: "Ortam yöneticileri" },
  { path: "/flow", title: "Akış editörü" },
  { path: "/ide", title: "MarchIDE" },
  { path: "/ide-shell", title: "IDE kabuğu" },
  { path: "/ide-live", title: "IDE kabuğu: canlı demo" },
];
/** Pages under one wildcard route (the menu lists them under their parent; titles for the breadcrumb). */
export const SUB_PAGES: PageInfo[] = [
  // one page per topic of a section (topics.ts, its start-up form topic-titles.gen.ts): /editors/terminal, /forms/select…
  // (their descriptions and March names come with the menu manifest, nav-meta.ts › withMeta)
  ...TOPIC_ROWS.map(([path, title, parent]) => ({ path, title, parent: parent ?? path.slice(0, path.lastIndexOf("/")) })),
];

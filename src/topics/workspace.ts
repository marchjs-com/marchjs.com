// The topics of /workspace (one page each, /workspace/<slug>): selection and data work on march/workspace — the bulk
// action bar (with the lasso and sortable behaviors), filter chips, the A–Z rail, grouped lists, search results, the
// speed dial, org charts, mind maps, dependency and family trees, import and export, the bento grid.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "bulk-action-bar", title: "Toplu eylem çubuğu", name: "BulkActionBar", desc: "Seçim yapılınca kayarak gelir: kaç öge seçili, tümünü seç, temizle ve sığmayınca menüye geçen eylemler; kementle seçimle birlikte.", group: "Seçim ve sürükle bırak" },
  { slug: "filter-chip-bar", title: "Filtre çipleri", name: "FilterChipBar", desc: "Sayılı ve ikonlu filtre çipleri: tek ya da çoklu seçim, tümünü temizle, kaydırma ya da +N menüsü.", group: "Listeler ve arama" },
  { slug: "index-rail", title: "A–Z dizin rayı", name: "IndexRail", desc: "Uzun listenin kenarında parmakla kaydırılan harf rayı: balon, dokunsal tık, Türkçe alfabe.", group: "Listeler ve arama" },
  { slug: "grouped-list", title: "Gruplu liste", name: "GroupedList", desc: "Yapışkan başlıklı, katlanan gruplar; A–Z rayı, seçim ve gruplar arası sürükle bırak.", group: "Listeler ve arama" },
  { slug: "search-results", title: "Arama sonuçları", name: "SearchResults", desc: "İşaretli eşleşmeler, \"Bunu mu demek istediniz\", tür sekmeleri ve kayıtlı aramalar.", group: "Listeler ve arama" },
  { slug: "speed-dial", title: "Hızlı eylem düğmesi", name: "SpeedDial", desc: "Eylemlerini yukarı, yana ya da yay üstünde açan yüzen düğme; sırayla gelen hareket.", group: "Listeler ve arama" },
  { slug: "org-chart", title: "Organizasyon şeması", name: "OrgChart", desc: "Kişi ağacı: dallar kayarak açılıp kapanır, arama kişiyi bulur, fotoğrafı sürükleyerek yönetici değişir.", group: "Yapı görünümleri" },
  { slug: "mind-map", title: "Zihin haritası", name: "MindMap", desc: "Ortada konu, iki yana renkli dallar: Enter, Tab, F2 ve Delete ile düzenlenir, oklarla gezilir.", group: "Yapı görünümleri" },
  { slug: "dependency-tree", title: "Bağımlılık ağacı", name: "DependencyTree", desc: "Paket ya da iş bağımlılıkları: sürüm, durum, tekrar ve döngü işaretleri, süzgeç ve kökten gelen yol.", group: "Yapı görünümleri" },
  { slug: "family-tree", title: "Soy ağacı", name: "FamilyTree", desc: "Kuşaklar yukarıdan aşağı: eşler yan yana, çocuklar çiftin altında, seçilenin soyu parlar.", group: "Yapı görünümleri" },
  { slug: "import-wizard", title: "İçe aktarma sihirbazı", name: "ImportWizard", desc: "CSV, Excel ya da yapıştırılan satırları şemaya aktarır: sütunları adından eşler, hatalı hücreleri yerinde düzeltirsin.", group: "Veri iş akışları" },
  { slug: "export-dialog", title: "Dışa aktarma penceresi", name: "ExportDialog", desc: "CSV, Excel, TSV ya da JSON; sütunları seç ve sırala, tüm / süzülen / seçilen satırlar, canlı önizleme.", group: "Veri iş akışları" },
  { slug: "bento-grid", title: "Bento ızgara", name: "BentoGrid", desc: "Farklı boyutta karolar sıkıca yerleşir, sırayla gelir; düzenleme kipinde sürükleyip boyutlandırırsın.", group: "Veri iş akışları" },
];

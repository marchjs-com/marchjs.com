// Selection and data work: the workspace family on march/workspace (bulk action bar, filter chips, A–Z rail, grouped
// lists, search results, speed dial, org chart, mind map, dependency and family trees, import, export, bento grid): one
// MarchIDE page per component (src/topics/workspace.ts); each draw function shows the component's card
// (src/catalog/workspace/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/workspace.ts";

export default function WorkspacePage(props: { params?: { rest?: string } }) {
  // the workspace components are their own entries (march/workspace, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "bulk-action-bar": () => <ComponentDemo folder="workspace/bulk-action-bar" title="BulkActionBar: fotoğraf klasörü" desc="Bir fotoğrafa tıklayın ya da boş yerde sürükleyerek kutu çizin (kement): çubuk kayarak gelir; yerleşimi, gelişi, eylem sayısını ve kementi panelden değiştirin."
      view={lazy(() => import("../catalog/workspace/bulk-action-bar/demo.tsx"), { placeholder: "card" })} />,
    "filter-chip-bar": () => <ComponentDemo folder="workspace/filter-chip-bar" title="FilterChipBar: görev filtreleri" desc="Çiplere basın, liste anında süzülür; tek / çoklu seçimi, kaldırılabilir çipleri ve taşma biçimini panelden değiştirin."
      view={lazy(() => import("../catalog/workspace/filter-chip-bar/demo.tsx"), { placeholder: "card" })} />,
    "index-rail": () => <ComponentDemo folder="workspace/index-rail" title="IndexRail: rehber ekranı" desc="Raydaki harflerin üstünde parmağınızı ya da fareyi kaydırın: balon harfi gösterir, liste oraya atlar; alfabeyi ve katlamayı panelden seçin."
      view={lazy(() => import("../catalog/workspace/index-rail/demo.tsx"), { placeholder: "card" })} />,
    "grouped-list": () => <ComponentDemo folder="workspace/grouped-list" title="GroupedList: ekip rehberi" desc="Başlıklara basıp grupları katlayın, A–Z rayıyla atlayın; ekibe göre gruplayınca kişileri ekipler arasında sürükleyin."
      view={lazy(() => import("../catalog/workspace/grouped-list/demo.tsx"), { placeholder: "card" })} />,
    "search-results": () => <ComponentDemo folder="workspace/search-results" title="SearchResults: yardım merkezi araması" desc="\"fatura\", \"iade\" ya da yanlış yazılmış \"faturra\" arayın: kelimeler işaretlenir, öneri düzeltir, sekmeler türe göre süzer, yıldız aramayı kaydeder."
      view={lazy(() => import("../catalog/workspace/search-results/demo.tsx"), { placeholder: "card" })} />,
    "speed-dial": () => <ComponentDemo folder="workspace/speed-dial" title="SpeedDial: not uygulaması" desc="Köşedeki düğmeye basın, bir eylem seçin: listeye yeni not eklenir; yönü (yay dahil), etiketleri ve karartmayı panelden değiştirin."
      view={lazy(() => import("../catalog/workspace/speed-dial/demo.tsx"), { placeholder: "card" })} />,
    "org-chart": () => <ComponentDemo folder="workspace/org-chart" title="OrgChart: şirket şeması" desc="Sayı rozetleriyle ekipleri açıp kapatın, kişi arayın; bir fotoğrafı başka bir yöneticinin kartına sürükleyin (klavyede Ctrl+X, oklar, Enter)."
      view={lazy(() => import("../catalog/workspace/org-chart/demo.tsx"), { placeholder: "card" })} />,
    "mind-map": () => <ComponentDemo folder="workspace/mind-map" title="MindMap: hafta sonu gezisi" desc="Bir konuya tıklayın: Enter yeni konu, Tab alt konu, F2 yeniden adlandırır, Delete siler, Ctrl+Z geri alır; oklarla gezinin."
      view={lazy(() => import("../catalog/workspace/mind-map/demo.tsx"), { placeholder: "card" })} />,
    "dependency-tree": () => <ComponentDemo folder="workspace/dependency-tree" title="DependencyTree: mağaza uygulamasının paketleri" desc="Eski ve açıklı paketler, tekrar ve döngü işaretli; bir pakete tıklayınca kökten ona giden yol görünür, süzgeçle arayın."
      view={lazy(() => import("../catalog/workspace/dependency-tree/demo.tsx"), { placeholder: "card" })} />,
    "family-tree": () => <ComponentDemo folder="workspace/family-tree" title="FamilyTree: dört kuşak" desc="Bir kişiye tıklayın: ataları ve torunları parlar; rozetlerle aileleri katlayın, Defne'yi bul en küçüğü görünüme getirir."
      view={lazy(() => import("../catalog/workspace/family-tree/demo.tsx"), { placeholder: "card" })} />,
    "import-wizard": () => <ComponentDemo folder="workspace/import-wizard" title="ImportWizard: müşteri listesini içe aktar" desc="Örnek dosya okunmuş durumda: İleri ile sütun eşlemesine, sonra hatalı e-posta ve tarihin işaretlendiği tabloya geçin, hücreyi düzeltip içe aktarın; panelden başka bir örnek dosya ya da başlık kipi seçin."
      view={lazy(() => import("../catalog/workspace/import-wizard/demo.tsx"), { placeholder: "card" })} />,
    "export-dialog": () => <ComponentDemo folder="workspace/export-dialog" title="ExportDialog: siparişleri muhasebeye aktar" desc="Dışa aktar'a basın: biçimi ve satırları seçin, sütunları sürükleyin ya da Boşluk ve oklarla sıralayın, önizleme dosyayı gösterir; indirmeyi panelden kapatınca şerit onExport'a geleni yazar."
      view={lazy(() => import("../catalog/workspace/export-dialog/demo.tsx"), { placeholder: "card" })} />,
    "bento-grid": () => <ComponentDemo folder="workspace/bento-grid" title="BentoGrid: kafe panosu" desc="Karolar görününce sırayla gelir; panelden düzenleme kipini açın, karoyu sürükleyin ya da köşesinden büyütün (klavye: Boşluk + oklar, Shift + oklar); sütun, satır yüksekliği ve girişi değiştirin."
      view={lazy(() => import("../catalog/workspace/bento-grid/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/workspace" topics={TOPICS} kicker="Bileşenler" title="Seçim ve veri işleri" lead="Kementle çoklu seçim ve her yerde çalışan sürükle bırak (march/behaviors/lasso, march/behaviors/sortable) ile toplu eylem çubuğu; filtre çipleri, A–Z rayı, yapışkan başlıklı gruplu liste, arama sonuçları ve hızlı eylem düğmesi; organizasyon şeması, zihin haritası, bağımlılık ve soy ağacı; içe aktarma sihirbazı, dışa aktarma penceresi ve bento ızgara. Hepsi march/workspace üstünde, ui paketinin dışında; her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}

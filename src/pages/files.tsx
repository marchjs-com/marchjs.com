// Dosyalar ve paylaşım: one MarchIDE page per component (src/topics/files.ts); each draw function shows the component's card
// (src/catalog/<category>/<name>/). The components are their own entries (outside the ui barrel): each card is a lazy part.
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/files.ts";

export default function FilesPage(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "file-explorer": () => <ComponentDemo folder="files/file-explorer" title="FileExplorer: ekip sürücüsü" desc="Klasöre çift tıklayın ya da Enter'a basın, yoldan geri dönün; F2 ile ad değiştirin, bir dosyayı klasöre ya da yoldaki bir parçaya sürükleyin."
      view={lazy(() => import("../catalog/files/file-explorer/demo.tsx"), { placeholder: "card" })} />,
    "file-preview": () => <ComponentDemo folder="files/file-preview" title="FilePreview: örnek dosyalar" desc="Seçeneklerden bir örnek seçin: not, JSON, CSV tablosu, kod, görsel ya da bilinmeyen baytlar; her biri kendi biçiminde açılır."
      view={lazy(() => import("../catalog/files/file-preview/demo.tsx"), { placeholder: "card" })} />,
    "zip-viewer": () => <ComponentDemo folder="files/zip-viewer" title="ZipViewer: proje arşivi" desc="\"src\" klasörünü açın, bir dosyayı açıp önizleyin, \"Arşive dön\" ile geri gelin; arşiv bu sayfada kodla yazıldı."
      view={lazy(() => import("../catalog/files/zip-viewer/demo.tsx"), { placeholder: "card" })} />,
    "drop-zone": () => <ComponentDemo folder="files/drop-zone" title="DropZone: destek talebinin ekleri" desc="Dosya bırakın, alan odaktayken Ctrl / ⌘ + V ile ekran görüntüsü ya da bağlantı yapıştırın, Gözat'a basın; yanlış tür nedeniyle reddedilir."
      view={lazy(() => import("../catalog/files/drop-zone/demo.tsx"), { placeholder: "card" })} />,
    "print-preview": () => <ComponentDemo folder="files/print-preview" title="PrintPreview: fatura" desc="Kâğıdı, yönü ve kenar boşluklarını değiştirin; sayfa sayısı değişir; Yazdır yalnız bu sayfaları yazdırır."
      view={lazy(() => import("../catalog/files/print-preview/demo.tsx"), { placeholder: "card" })} />,
    "share-sheet": () => <ComponentDemo folder="files/share-sheet" title="ShareSheet: gezi gönderisi" desc="Paylaş'a basın: bağlantıyı kopyalayın, QR kodu açın, e-posta ya da kendi hedefimizi seçin; sistem paylaşımını seçeneklerden açın."
      view={lazy(() => import("../catalog/files/share-sheet/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/files" topics={TOPICS} kicker="Bileşenler" title="Dosyalar ve paylaşım" lead="Dosya gezgini, her türden dosya önizlemesi, zip içeriği, bırakma ve yapıştırma alanı, yazdırma önizlemesi ve paylaşım sayfası. Hepsi march/files üstünde: tarayıcının kendi yetenekleriyle, kütüphanesiz. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}

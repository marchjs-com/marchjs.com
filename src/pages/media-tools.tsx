// Media library and tools: one MarchIDE page per component of march/library (src/topics/media-tools.ts): the shared
// library every editor opens from and saves to, uploads, privacy-friendly embeds and share sizes (Kitaplık); the media
// tools on march/media-tools and the offline manager (Araçlar). Each demo is a lazy part: its component code stays out
// of this route's chunk until its page opens. The demo media are made on the spot (canvas drawings, recorded canvas
// clips, synthesized sounds) or the site's own synthesized files (public/media).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/media-tools.ts";

export default function MediaToolsPage(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "media-library": () => <ComponentDemo folder="library/media-library" title="MediaLibrary: medya kitaplığı" desc="Bir dosya bırakın: küçük resmi çıkar. Bir kartı soldaki klasöre sürükleyin, etiketleyin, arayın. Kopyalar benzer resimleri yan yana koyar; Enter açar, Delete siler (geri alınabilir)."
      view={lazy(() => import("../catalog/library/media-library/demo.tsx"), { placeholder: "card" })} />,
    "upload-queue": () => <ComponentDemo folder="library/upload-queue" title="UploadQueue: yükleme kuyruğu" desc="Dosyalar bellekteki sahte bir depoya gerçekten yüklenir: hız, kalan süre, duraklat, sürdür; ara sıra bir parça düşer ve yeniden denenir. Tepsi görünümü köşede halkaya katlanır."
      view={lazy(() => import("../catalog/library/upload-queue/demo.tsx"), { placeholder: "card" })} />,
    "transfer-row": () => <ComponentDemo folder="feedback/transfer-row" title="TransferRow: aktarım satırı" desc="Yolda olan tek dosya: yükleme ya da indirme. Duraklatın, sürdürün, iptal edin; bitince küçük görselin üstünde onay belirir."
      view={lazy(() => import("../catalog/feedback/transfer-row/demo.tsx"), { placeholder: "card" })} />,
    "safe-embed": () => <ComponentDemo folder="library/safe-embed" title="SafeEmbed: güvenli video gömme" desc="Tıklamadan sağlayıcıdan hiçbir şey yüklenmez: önce poster ve bildirim. Oynat deyince video gizlilik adresinden açılır; sayfa çerçeveye izin vermiyorsa “İzle” bağlantısı çıkar."
      view={lazy(() => import("../catalog/library/safe-embed/demo.tsx"), { placeholder: "card" })} />,
    "share-outputs": () => <ComponentDemo folder="library/share-outputs" title="ShareOutputs: paylaşım boyutları" desc="Odak noktasını sürükleyin: bütün önizlemeler onu izler. Tek tuşla hikâye, gönderi, kapak ve video boyutlarının hepsi çıkar; indirin ya da paylaşın."
      view={lazy(() => import("../catalog/library/share-outputs/demo.tsx"), { placeholder: "card" })} />,
    "media-inspector": () => <ComponentDemo folder="library/media-inspector" title="MediaInspector: medya denetçisi" desc="Oynayan klibin sayıları canlı akar: çözünürlük, kare hızı, bit hızı, tampon. Katman görünümünde Shift+I paneli açıp kapatır; Hata ayıklayıcı seçeneği aynı paneli Debugger'ın bir bölümü yapar."
      view={lazy(() => import("../catalog/library/media-inspector/demo.tsx"), { placeholder: "card" })} />,
    "codec-support": () => <ComponentDemo folder="library/codec-support" title="CodecSupport: kodek desteği" desc="Bu tarayıcının her kodekle ne yapabildiği: oynatma, çözme, kodlama, kayıt; donanım işaretli. Video / ses süzer, rapor kopyalanır."
      view={lazy(() => import("../catalog/library/codec-support/demo.tsx"), { placeholder: "card" })} />,
    "size-target": () => <ComponentDemo folder="library/size-target" title="SizeTarget: boyuta sıkıştır" desc="Bir hedef seçip Sıkıştır'a basın: ölçer dosyayı hedefle karşılaştırır, sonuç önce / sonra görünür. Kendi dosyanızı da bırakabilirsiniz."
      view={lazy(() => import("../catalog/library/size-target/demo.tsx"), { placeholder: "card" })} />,
    "quality-compare": () => <ComponentDemo folder="library/quality-compare" title="QualityCompare: kalite karşılaştırma" desc="Kaliteyi düşürün: puanlar, ısı haritası ve “aynı kalite, daha küçük” önerisi onu izler. Ayıracı sürükleyin, görünümü değiştirin; seste A / B aynı ses düzeyinde dinlenir."
      view={lazy(() => import("../catalog/library/quality-compare/demo.tsx"), { placeholder: "card" })} />,
    "flash-report": () => <ComponentDemo folder="library/flash-report" title="FlashReport: flaş güvenliği" desc="Küçük bir deneme klibi ortasında bilerek yanıp söner: şerit tarama ilerledikçe dolar, kart riski açıklar ve güvenli sürümü önerir. Klip küçük ve duraklatılmış kalır."
      view={lazy(() => import("../catalog/library/flash-report/demo.tsx"), { placeholder: "card" })} />,
    "offline-button": () => <ComponentDemo folder="library/offline-button" title="OfflineButton: çevrimdışı indir" desc="Düğmeye basın: indirme sahte, yavaş bir ağdan gelir ve halka dolar. Basarak duraklatın ya da sürdürün; bitince onay çizilir. Uzun basış ya da sağ tık kaldır / yeniden dene menüsünü açar."
      view={lazy(() => import("../catalog/library/offline-button/demo.tsx"), { placeholder: "card" })} />,
    "download-queue": () => <ComponentDemo folder="library/download-queue" title="DownloadQueue: indirilenler" desc="İndir'e basın: süren indirmeler üstte, kaydedilenler altta. Duraklatın, iptal edin, sıralayın; kota çubuğu kullanılan alanı gösterir."
      view={lazy(() => import("../catalog/library/download-queue/demo.tsx"), { placeholder: "card" })} />,
  };
  return <Hub section="/media-tools" topics={TOPICS} kicker="Bileşenler" title="Medya kitaplığı ve araçları" lead="Bütün editörlerin paylaştığı medya kitaplığı, yükleme kuyruğu, çevrimdışı indirme, izinli video gömme ve paylaşım boyutları; oynayan medyanın denetçisi, kodek desteği, boyuta sıkıştırma, kalite karşılaştırma ve flaş güvenliği. Her metin, parça ve hareket sizin; klavye, ekran okuyucu ve azaltılmış hareket dahil." render={RENDER} params={props.params} />;
}

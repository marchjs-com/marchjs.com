// The topics of /media-tools (one page each, /media-tools/<slug>): the shared media library, uploads, privacy-friendly
// embeds and share sizes (Kitaplık); the media tools on march/media-tools and the offline manager: inspector, codec
// support, compress to a size, quality compare, flash safety, download for offline (Araçlar). The section page loads
// only this file.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "media-library", title: "Medya kitaplığı", name: "MediaLibrary", desc: "Bütün resim, video ve sesler tek yerde: klasör, etiket, arama, kopya bulucu ve küçük resimler; her editör buradan açar ve buraya kaydeder.", group: "Kitaplık" },
  { slug: "upload-queue", title: "Yükleme kuyruğu", name: "UploadQueue", desc: "Yükleme yöneticisini izleyen kuyruk: özet, toplu düğmeler, dosya başına satır; liste, sıkı ya da köşede halkaya katlanan tepsi.", group: "Kitaplık" },
  { slug: "transfer-row", title: "Aktarım satırı", name: "TransferRow", desc: "Yolda olan bir dosya: küçük görsel, ad, ilerleme, hız, kalan süre ve duruma uyan düğmeler; yükleme ya da indirme.", group: "Kitaplık" },
  { slug: "safe-embed", title: "Güvenli video gömme", name: "SafeEmbed", desc: "Video sitelerinin videolarını tıklayana kadar hiçbir şey yüklemeden, izinle ve gizlilik adresinden gösterir.", group: "Kitaplık" },
  { slug: "share-outputs", title: "Paylaşım boyutları", name: "ShareOutputs", desc: "Tek resim ya da videodan hikâye, gönderi, kapak ve video boyutlarının hepsini odak noktasıyla tek tuşla üretir.", group: "Kitaplık" },
  { slug: "media-inspector", title: "Medya denetçisi", name: "MediaInspector", desc: "Oynayan videonun canlı sayıları: kodek, çözünürlük, kare hızı, bit hızı, düşen kareler, tampon; panel, katman ya da hata ayıklayıcı bölümü.", group: "Araçlar" },
  { slug: "codec-support", title: "Kodek desteği", name: "CodecSupport", desc: "Bu cihaz hangi kodeği oynatır, çözer, kodlar ve kaydeder: donanım işaretli tablo, en iyi seçim ve kopyalanabilir rapor.", group: "Araçlar" },
  { slug: "size-target", title: "Boyuta sıkıştır", name: "SizeTarget", desc: "Fotoğraf, video ya da sesi seçtiğin boyuta sığdırır: hedef ölçer, canlı ilerleme, önce / sonra ve kitaplığa kaydet.", group: "Araçlar" },
  { slug: "quality-compare", title: "Kalite karşılaştırma", name: "QualityCompare", desc: "Kopya aslı kadar iyi mi: bölünmüş görünüm, ısı haritası, PSNR / SSIM, ses için SNR ve “aynı kalite, daha küçük” önerisi.", group: "Araçlar" },
  { slug: "flash-report", title: "Flaş güvenliği", name: "FlashReport", desc: "Video ya da animasyonda nöbet tetikleyebilecek flaşları bulur (WCAG 2.3.1), riskli bölümü işaretler, oynatmadan önce uyarır.", group: "Araçlar" },
  { slug: "offline-button", title: "Çevrimdışı indir", name: "OfflineButton", desc: "Tek dokunuşla bir medyayı çevrimdışı kaydeder: simgenin çevresinde dolan halka, duraklat, bitince çizilen onay.", group: "Araçlar" },
  { slug: "download-queue", title: "İndirilenler", name: "DownloadQueue", desc: "Çevrimdışı kitaplık: süren indirmeler, kaydedilen medya, sıralama, kota çubuğu ve kalıcı depolama.", group: "Araçlar" },
];

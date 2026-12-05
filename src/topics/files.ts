// The topics of /files (one page each, /files/<slug>): march/files components.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "file-explorer", title: "Dosya gezgini", name: "FileExplorer", desc: "Klasör ve dosyalar kutucuk ya da satır olarak: yol, seçim, klavye, F2 ile yerinde yeniden adlandırma, klasöre sürükleyerek taşıma, sistemden dosya bırakma.", group: "Gezgin" },
  { slug: "file-preview", title: "Dosya önizleme", name: "FilePreview", desc: "Her türden dosyanın önizlemesi: görsel, video, ses, renkli kod, JSON ağacı, CSV tablosu, zip içeriği, yazı tipi örnekleri, PDF kartı, onaltılık baytlar.", group: "Gezgin" },
  { slug: "zip-viewer", title: "Zip görüntüleyici", name: "ZipViewer", desc: "Bir zip arşivinin içini açmadan gösterir: klasörler gezginde, dosya sayısı ve kazanç özeti, bir dosya yalnız o girdi açılarak önizlenir.", group: "Gezgin" },
  { slug: "drop-zone", title: "Bırakma ve yapıştırma alanı", name: "DropZone", desc: "Getirilen her şeyi alan alan: bırakılan ya da seçilen dosyalar, yapıştırılan ekran görüntüleri, metin ve bağlantılar; sayfa geneli perde, nedenli reddetme.", group: "Alma ve verme" },
  { slug: "print-preview", title: "Yazdırma önizlemesi", name: "PrintPreview", desc: "İçeriği yazdırmadan önce kâğıt üzerinde gösterir: A4, A5, Letter, Legal; dikey ya da yatay, kenar boşlukları, üst bilgi ve sayfa numaraları, tam bu sayfaları yazdırır.", group: "Alma ve verme" },
  { slug: "share-sheet", title: "Paylaşım sayfası", name: "ShareSheet", desc: "Önce sistemin paylaşım sayfası; yoksa önizleme kartı, bağlantıyı kopyala, e-posta, mesaj, QR kod ve kendi hedeflerinle alttan açılan sayfa.", group: "Alma ve verme" },
];

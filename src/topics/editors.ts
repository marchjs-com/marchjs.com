// The topics of /editors (one page each, /editors/<slug>): titles, one-line descriptions, groups. The section page loads
// only this file; src/topics.ts gathers every section for the menu, MarchIDE and the start-up titles.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "rich-text", title: "Zengin metin", name: "RichTextEditor", desc: "Biçimli metin, bağlantı, liste; Markdown giriş ve çıkış.", group: "Metin" },
  { slug: "markdown", title: "Markdown düzenleyici", name: "MarkdownEditor", desc: "Solda Markdown, sağda canlı önizleme; bölmeler birlikte kayar.", group: "Metin" },
  { slug: "format-toolbar", title: "Biçimlendirme çubuğu", name: "FormatToolbar", desc: "Kalın, italik, başlık, liste, bağlantı, geri al: araçlar, adlar, ikonlar ve kısayol ipuçları sizin.", group: "Metin" },
  { slug: "editor-frame", title: "Editör çerçevesi", name: "EditorFrame", desc: "Kenar ve odak halkası, üst çubuk, yazma alanı, alt çubuk: kendi editörünüz için aynı görünüm.", group: "Metin" },
  { slug: "source", title: "Kod düzenleyici", name: "SourceEditor", desc: "Tam kod editörü: sözdizimi ağacı, katlama, tamamlama, değer editörleri, mini harita, Vim/Emacs; March temasıyla, görünür olunca yüklenir.", group: "Metin" },
  { slug: "json", title: "JSON düzenleyici", name: "JsonEditor", desc: "Aynı JSON metinde ve ağaçta; satır/sütunlu hata, biçimlendir.", group: "Veri" },
  { slug: "tree", title: "JSON ağacı", name: "TreeEditor", desc: "Satır satır düzenleme, tür rozetleri, şema doğrulaması, geri al.", group: "Veri" },
  { slug: "terminal", title: "Terminal", name: "Terminal", desc: "Komutlar, ANSI renkler, tablo ve JSON çıktısı; pencereli hâli.", group: "Veri" },
  { slug: "source-control", title: "Kaynak denetimi (git)", name: "SourceControl", desc: "Değişiklikler, parça parça hazırlama, commit, geçmiş grafiği, dallar, çakışma çözücü, GitHub.", group: "Veri" },
  { slug: "debugger", title: "Hata ayıklayıcı", name: "Debugger", desc: "Kesme noktası, adım adım, izlenenler, çağrı yığını; kayıtta zamanda geri.", group: "Veri" },
  { slug: "color", title: "Renk seçici", name: "ColorPicker", desc: "HSV alanı, saydamlık, göz damlası, paletler.", group: "Görsel" },
  { slug: "font", title: "Yazı tipi seçici", name: "FontPicker", desc: "Sistem ve Google yazı tipleri tek listede; arama, canlı önizleme, favoriler.", group: "Görsel" },
  { slug: "gradient", title: "Gradyan", name: "GradientEditor", desc: "Duraklar ve açı; CSS çıktısı.", group: "Görsel" },
  { slug: "image-cropper", title: "Resim kırpıcı", name: "ImageCropper", desc: "Döndürme, oran, yakınlaştırma, aynalama.", group: "Görsel" },
  { slug: "image-editor", title: "Fotoğraf düzenleyici", name: "ImageEditor", desc: "Kırp, filtre seç, ışığı ayarla, bitti: geri al, basılı tutunca asıl, tahmini dosya boyutu.", group: "Fotoğraf" },
  { slug: "image-view", title: "Görsel görünümü", name: "ImageView", desc: "Düzenleme listesini GPU'da canlı gösterir; basılı tut, aslını gör.", group: "Fotoğraf" },
  { slug: "filter-strip", title: "Filtre şeridi", name: "FilterStrip", desc: "Fotoğrafının canlı küçük resimleriyle filtre seç; üstüne gel, önizle.", group: "Fotoğraf" },
  { slug: "crop-box", title: "Kırpma çerçevesi", name: "CropBox", desc: "Her içeriğin üstünde kırpma çerçevesi: oranlar, daire, kılavuzlar, ufku düzleme.", group: "Fotoğraf" },
  { slug: "adjust-slider", title: "Ayar kaydırıcısı", name: "AdjustSlider", desc: "Fotoğraf ayarı kaydırıcısı: nötr noktadan dolgu, boyalı iz, işaretli değer; çift tıkla ya da Delete ile sıfırla.", group: "Fotoğraf" },
  { slug: "curve-editor", title: "Eğri düzenleyici", name: "CurveEditor", desc: "Ton eğrileri: RGB ve kanal kanal, sürüklenen noktalar, arkada histogram.", group: "Fotoğraf" },
  { slug: "image-histogram", title: "Histogram (fotoğraf)", name: "ImageHistogram", desc: "Fotoğrafın tonları: RGB, parlaklık, kırpılma uyarıları.", group: "Fotoğraf" },
  { slug: "tool-rail", title: "Araç rayı", name: "ToolRail", desc: "Düzenleyici araç rayı: etkin araca kayan hap, kısayollar, adlar ipucunda, altında ya da üzerine gelince.", group: "Fotoğraf" },
  { slug: "photo-editor", title: "Katmanlı fotoğraf düzenleyici", name: "PhotoEditor", desc: "Katmanlar, maskeler, seçimler, basınca duyarlı fırça, dönüştürme, yazı, ayar katmanları, geçmiş; PSD ve PNG/JPEG/WebP dışa aktarma.", group: "Fotoğraf" },
  { slug: "zoom-pan", title: "Yakınlaştır ve kaydır", name: "ZoomPan", desc: "Fotoğrafı tekerlekle, parmakla ya da tuşlarla yakınlaştır ve kaydır; çift tıkla sığdır ↔ %100, 8× üstünde piksel ızgarası.", group: "Fotoğraf" },
  { slug: "easing", title: "Hareket eğrisi", name: "EasingCurveEditor", desc: "cubic-bezier tutamakları, hazır eğriler, canlı önizleme.", group: "Hareket" },
  { slug: "keyframes", title: "Zaman çizelgesi", name: "KeyframeTimeline", desc: "Anahtar kareler, sürükleyerek zamanlama, kare başına eğri.", group: "Hareket" },
];

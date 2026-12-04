// The topics of /video (one page each, /video/<slug>): streaming-style video players and browse screens on march/av and
// the player family: the players (stream, theater, course, live), their streaming parts and the browse screens; and
// professional editing (march/video/pro on march/studio): the pro editor, its bins, monitors and speed panel.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "stream-player", title: "Dizi ve film oynatıcı", name: "StreamPlayer", desc: "Yayın hizmeti oynatıcısı: girişi atla, jenerikte sıradaki bölüm, hâlâ izliyor musun, kaldığın yerden, bölümler ve ses / altyazı panelleri.", group: "Oynatıcılar" },
  { slug: "theater-player", title: "İzleme sayfası", name: "TheaterPlayer", desc: "Video sitesinin izleme sayfası: bölüm başlıkları, otomatik oynatmalı kuyruk, zamanlı yorumlar ve sinema modu.", group: "Oynatıcılar" },
  { slug: "course-player", title: "Ders oynatıcı", name: "CoursePlayer", desc: "Çevrim içi kursun dersleri: tamamlandı işaretleri, ana iliştirilen notlar ve videoyla ilerleyen döküm.", group: "Oynatıcılar" },
  { slug: "live-player", title: "Canlı yayın oynatıcı", name: "LivePlayer", desc: "Canlı yayın: atan CANLI rozeti, canlıya dön, yuvarlanan izleyici sayısı ve yanında canlı sohbet.", group: "Oynatıcılar" },
  { slug: "reels-feed", title: "Kısa video akışı", name: "ReelsFeed", desc: "Dikey kısa videolar: ekran başına bir video, dokun duraklat, çift dokun beğen, tek ses açma.", group: "Oynatıcılar" },
  { slug: "compare-video", title: "Video karşılaştırma", name: "CompareVideo", desc: "İki video adım adım: sürüklenen bölücü, yan yana ya da A/B, tek çubuk ikisini de oynatır.", group: "Oynatıcılar" },
  { slug: "video-360", title: "360° video", name: "Video360", desc: "WebGL'de 360° video ya da görsel: sürükleyerek bak, yakınlaştır, pusula, cihazla bak.", group: "Oynatıcılar" },
  { slug: "skip-button", title: "Girişi atla", name: "SkipButton", desc: "Giriş, özet ya da jenerik aralığındayken görünen hap; kalan süreyi doldurur, basınca atlar.", group: "Oynatıcı parçaları" },
  { slug: "up-next", title: "Sıradaki bölüm", name: "UpNext", desc: "Jenerikteki sonraki bölüm kartı: geri sayım çubuğu sıfırda oynatır; üstüne gelmek bekletir.", group: "Oynatıcı parçaları" },
  { slug: "still-watching", title: "Hâlâ izliyor musun?", name: "StillWatching", desc: "Uzun otomatik oynatmadan sonra soran perde: oynatıcıyı duraklatır, Devam et / Çık.", group: "Oynatıcı parçaları" },
  { slug: "resume-prompt", title: "Kaldığın yerden", name: "ResumePrompt", desc: "Oynatmadan önce “12:34 anından devam et” ya da “Baştan başla” seçimi, izlenen çizgiyle.", group: "Oynatıcı parçaları" },
  { slug: "buffering-veil", title: "Arabellek perdesi", name: "BufferingVeil", desc: "Oynatıcı beklerken görüntüyü karartan ve birleşip ayrılan sıvı lekeler çizen gösterge.", group: "Oynatıcı parçaları" },
  { slug: "episode-list", title: "Bölüm listesi", name: "EpisodeList", desc: "Sezon seçici ve bölüm satırları: küçük görsel, süre, özet, izlenen çizgi, tamamlandı işareti.", group: "Oynatıcı parçaları" },
  { slug: "track-panel", title: "Ses ve altyazı paneli", name: "TrackPanel", desc: "Ses dilleri (sesli betimleme, yorum) ve altyazılar (SDH, zorunlu) iki sütunda, altında altyazı görünümü.", group: "Oynatıcı parçaları" },
  { slug: "quality-menu", title: "Kalite menüsü", name: "QualityMenu", desc: "Kaynaklar (HD / 4K) ve ağa göre seçen Otomatik; seçim zamanı ve oynatma durumunu korur.", group: "Oynatıcı parçaları" },
  { slug: "cast-button", title: "Yansıt düğmesi", name: "CastButton", desc: "Videoyu başka ekrana gönderen düğme; yalnız tarayıcı destekliyorsa görünür.", group: "Oynatıcı parçaları" },
  { slug: "age-badge", title: "Yaş sınırı rozeti", name: "AgeBadge", desc: "7+, 13+, 18+ ya da PG-13: tona göre renk, içerik uyarıları ve ebeveyn kilidi işareti.", group: "Oynatıcı parçaları" },
  { slug: "billboard", title: "Vitrin", name: "Billboard", desc: "Göz atma ekranının büyük vitrini: Ken Burns kapak, sessiz fragman, özet, Oynat ve Daha fazla bilgi.", group: "Göz atma" },
  { slug: "title-card", title: "Yapım kartı", name: "TitleCard", desc: "Üstüne gelince büyüyen kart: sessiz önizleme, oynat / listeye ekle / beğen, etiketler, ilk 10 numarası.", group: "Göz atma" },
  { slug: "title-row", title: "Yapım sırası", name: "TitleRow", desc: "Başlıklı kart sırası: tam görünüm sayfalama, sonrakinin ucu, sayfa çizgileri, Tümünü keşfet.", group: "Göz atma" },
  { slug: "title-detail", title: "Yapım ayrıntısı", name: "TitleDetail", desc: "Karttan büyüyüp ona dönen ayrıntı penceresi: fragman, bölümler, benzerleri, oyuncular.", group: "Göz atma" },
  { slug: "profile-picker", title: "Kim izliyor?", name: "ProfilePicker", desc: "Profil ekranı: renkli avatarlar, çocuk profili, PIN kilidi, profilleri yönet.", group: "Göz atma" },
  { slug: "title-search", title: "Yapım araması", name: "TitleSearch", desc: "Katalog araması: Türkçe katlamalı bulanık sıralama, tür çipleri, yerine kayan sonuç kartları.", group: "Göz atma" },
  { slug: "pro-video-editor", title: "Profesyonel video düzenleyici", name: "ProVideoEditor", desc: "Klasörler, kaynak monitörü ve üç noktalı ekle / üzerine yaz, hız eğrileri, renk düzeltme ve kırpma monitörü; her düzenleme geri alınabilir.", group: "Profesyonel düzenleme" },
  { slug: "media-bins", title: "Proje klasörleri", name: "MediaBins", desc: "Klasör ağacı, akıllı koleksiyonlar, yazım hatasını affeden arama, renk etiketleri, alt klipler ve zaman çizelgesine sürükleme.", group: "Profesyonel düzenleme" },
  { slug: "video-monitor", title: "Kaynak ve program monitörü", name: "VideoMonitor", desc: "SMPTE zaman kodu, giriş / çıkış işaretleri, J-K-L ve shuttle, güvenli alan kılavuzları, ekle ve üzerine yaz.", group: "Profesyonel düzenleme" },
  { slug: "trim-monitor", title: "Kırpma monitörü", name: "TrimMonitor", desc: "Kesmenin iki yanı yan yana: zaman kodu ve fark, ripple ve roll düğmeleri, [ ] \ tuşları.", group: "Profesyonel düzenleme" },
  { slug: "time-remap-editor", title: "Hız ve zaman eşleme", name: "TimeRemapEditor", desc: "Hız grafiğinde sürüklenen bölümler, rampalar, mermi zamanı, kare dondurma, ters oynatma ve kare harmanlama.", group: "Profesyonel düzenleme" },
];

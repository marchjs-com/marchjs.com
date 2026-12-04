// Video: streaming-style video players and browse screens on march/av and the player family, and the professional
// editor on march/studio and march/video/pro (march/video): one
// MarchIDE page per component (src/topics/video.ts); each draw function shows the component's card
// (src/catalog/video/<name>/: demo.tsx, playground.ts). The demos play the site's own synthesized clips (public/media).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/video.ts";

export default function VideoPage(props: { params?: { rest?: string } }) {
  // the video components are their own entries (march/video, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "stream-player": () => <ComponentDemo folder="video/stream-player" title="StreamPlayer: dizi ve film oynatıcı" desc="Oynat'a basın: 0,5–3,5 saniyede Girişi atla belirir; 9. saniyede jenerik başlar, görüntü kenara küçülür ve sıradaki bölüm geri sayar. Çubuktaki Bölümler ve Ses ve altyazılar düğmeleri panelleri açar; seçenekler her parçayı kapatır."
      view={lazy(() => import("../catalog/video/stream-player/demo.tsx"), { placeholder: "card" })} />,
    "theater-player": () => <ComponentDemo folder="video/theater-player" title="TheaterPlayer: izleme sayfası" desc="Bir bölüm başlığına basın, video oraya atlar; T tuşu ya da çubuktaki düğme sinema modunu açar. Yorumların avatarları hem altta hem Seekbar üzerinde durur; kuyruktan bir video seçin ya da Otomatik oynat'ı kapatın."
      view={lazy(() => import("../catalog/video/theater-player/demo.tsx"), { placeholder: "card" })} />,
    "course-player": () => <ComponentDemo folder="video/course-player" title="CoursePlayer: ders oynatıcı" desc="Dersi izleyin: %90'da tamamlandı işareti gelir ve kurs çubuğu dolar. Notlar'da yazmaya başladığınız an saklanır; nota basınca o ana dönülür. Döküm videoyla birlikte ilerler, bir kelimeye basmak oraya atlar."
      view={lazy(() => import("../catalog/video/course-player/demo.tsx"), { placeholder: "card" })} />,
    "live-player": () => <ComponentDemo folder="video/live-player" title="LivePlayer: canlı yayın" desc="Yayını durdurun ya da geri sarın: CANLI rozeti söner ve Canlıya dön belirir. İzleyici sayısı yuvarlanarak değişir, sohbet kendiliğinden dolar; bir mesaj yazın ya da çubuktaki düğmeyle sohbeti gizleyin."
      view={lazy(() => import("../catalog/video/live-player/demo.tsx"), { placeholder: "card" })} />,
    "reels-feed": () => <ComponentDemo folder="video/reels-feed" title="ReelsFeed: kısa video akışı" desc="Kaydırın ya da ok tuşlarıyla sonraki videoya geçin; yalnız görünen oynar. Dokunmak duraklatır, çift dokunmak kalp patlamasıyla beğenir; tek bir ses düğmesi bütün akışın sesini açar."
      view={lazy(() => import("../catalog/video/reels-feed/demo.tsx"), { placeholder: "card" })} />,
    "compare-video": () => <ComponentDemo folder="video/compare-video" title="CompareVideo: iki video adım adım" desc="Bölücüyü sürükleyin: iki video aynı anda oynar, biri durursa öbürü de durur. Kipi yan yana ya da A/B yapın; tek çubuk ikisini birlikte sarar."
      view={lazy(() => import("../catalog/video/compare-video/demo.tsx"), { placeholder: "card" })} />,
    "video-360": () => <ComponentDemo folder="video/video-360" title="Video360: 360° görünüm" desc="Görüntüyü sürükleyerek etrafa bakın, tekerlek ya da iki parmakla yakınlaştırın; oklar ve + / − da çalışır, Home sıfırlar. İlk dokunuşa kadar kendiliğinden döner; pusula yönü gösterir."
      view={lazy(() => import("../catalog/video/video-360/demo.tsx"), { placeholder: "card" })} />,
    "skip-button": () => <ComponentDemo folder="video/skip-button" title="SkipButton: girişi atla" desc="Video 0,5 saniyede girişe girer: hap belirir, dolgusu kalan süreyi gösterir, basınca girişin sonuna atlar. Jenerikte (9 sn) yeniden görünür; yeri, görünümü ve metni seçeneklerden değişir."
      view={lazy(() => import("../catalog/video/skip-button/demo.tsx"), { placeholder: "card" })} />,
    "up-next": () => <ComponentDemo folder="video/up-next" title="UpNext: sıradaki bölüm" desc="Geri sayım çubuğu sıfıra gelince sıradaki bölüm başlar; kartın üstüne gelmek ya da odaklanmak sayımı bekletir, Esc vazgeçer. Yeniden düğmesi sayımı baştan başlatır."
      view={lazy(() => import("../catalog/video/up-next/demo.tsx"), { placeholder: "card" })} />,
    "still-watching": () => <ComponentDemo folder="video/still-watching" title="StillWatching: hâlâ izliyor musun?" desc="Perde açılınca oynatıcı durur, odak Devam et'tedir; Çık ya da Devam et'e basın. Sor düğmesi perdeyi yeniden açar."
      view={lazy(() => import("../catalog/video/still-watching/demo.tsx"), { placeholder: "card" })} />,
    "resume-prompt": () => <ComponentDemo folder="video/resume-prompt" title="ResumePrompt: kaldığın yerden" desc="Devam et videoyu kaldığınız saniyeden oynatır, Baştan başla sıfırdan. Kalınan yer seçeneği izlenen çizgiyi ve metni değiştirir."
      view={lazy(() => import("../catalog/video/resume-prompt/demo.tsx"), { placeholder: "card" })} />,
    "buffering-veil": () => <ComponentDemo folder="video/buffering-veil" title="BufferingVeil: arabellek perdesi" desc="Anahtar açıkken perde, görüntü takılmış gibi belirir: sıvı lekeler döner ve birleşir. Çizimi halka ya da nabız yapın, gecikmeyi artırın; azaltılmış harekette durağan bir halka kalır."
      view={lazy(() => import("../catalog/video/buffering-veil/demo.tsx"), { placeholder: "card" })} />,
    "episode-list": () => <ComponentDemo folder="video/episode-list" title="EpisodeList: bölüm listesi" desc="Sezon seçiciyle sezonu değiştirin, bir bölüme basın: çalıyor işareti ona geçer. Ders kipinde tamamlanan bölümler tik alır; sıkı düzen satırları küçültür."
      view={lazy(() => import("../catalog/video/episode-list/demo.tsx"), { placeholder: "card" })} />,
    "track-panel": () => <ComponentDemo folder="video/track-panel" title="TrackPanel: ses ve altyazı" desc="Ses ve altyazı dilini seçin; boyut, renk ve arka plan örnek satırı hemen değiştirir. Görünüm sitenin bütün oynatıcılarıyla paylaşılır ve hatırlanır."
      view={lazy(() => import("../catalog/video/track-panel/demo.tsx"), { placeholder: "card" })} />,
    "quality-menu": () => <ComponentDemo folder="video/quality-menu" title="QualityMenu: kalite menüsü" desc="Çarka basın: kaynaklar HD / 4K etiketleriyle listelenir, Otomatik ağa göre seçer. Ağ seçeneğini yavaş ya da veri tasarrufu yapın, otomatik seçim düşer."
      view={lazy(() => import("../catalog/video/quality-menu/demo.tsx"), { placeholder: "card" })} />,
    "cast-button": () => <ComponentDemo folder="video/cast-button" title="CastButton: yansıt" desc="Chrome, Edge ya da Safari'de düğmeye basın: tarayıcının cihaz seçicisi açılır, bağlanınca düğme basılı görünür. Desteklemeyen tarayıcıda gizlenir; seçenek onu her zaman gösterir."
      view={lazy(() => import("../catalog/video/cast-button/demo.tsx"), { placeholder: "card" })} />,
    "age-badge": () => <ComponentDemo folder="video/age-badge" title="AgeBadge: yaş sınırı" desc="Sistem seçeneği yaş ve MPA dereceleri arasında geçer; renk tondan gelir. Cam görünüm kapak üstünde okunur, kilit ebeveyn denetimini gösterir."
      view={lazy(() => import("../catalog/video/age-badge/demo.tsx"), { placeholder: "card" })} />,
    "billboard": () => <ComponentDemo folder="video/billboard" title="Billboard: göz atma vitrini" desc="Vitrin görününce sessiz fragman başlar, özet yavaşça çekilir ve bitince kapak geri gelir. Ses düğmesiyle sesi açın; Oynat ve Daha fazla bilgi olay verir."
      view={lazy(() => import("../catalog/video/billboard/demo.tsx"), { placeholder: "card" })} />,
    "title-card": () => <ComponentDemo folder="video/title-card" title="TitleCard: yapım kartı" desc="Bir kartın üstüne gelin ya da Tab ile odaklanın: kart içeri doğru büyür, sessiz önizleme oynar ve düğmeler belirir. Biçimi afiş, devam ya da ilk 10 yapın."
      view={lazy(() => import("../catalog/video/title-card/demo.tsx"), { placeholder: "card" })} />,
    "title-row": () => <ComponentDemo folder="video/title-row" title="TitleRow: yapım sırası" desc="Oklarla tam bir görünüm sayfalanır, üstteki çizgiler sayfayı gösterir; ok tuşları kartlar arasında gezer. Yükleniyor seçeneği iskeletleri gösterir."
      view={lazy(() => import("../catalog/video/title-row/demo.tsx"), { placeholder: "card" })} />,
    "title-detail": () => <ComponentDemo folder="video/title-detail" title="TitleDetail: yapım ayrıntısı" desc="Karta ya da Ayrıntıyı aç'a basın: pencere karttan büyür, kapanınca ona geri küçülür. Bölümler, benzerleri, oyuncular ve hakkında bölümleri seçeneklerden kapanır."
      view={lazy(() => import("../catalog/video/title-detail/demo.tsx"), { placeholder: "card" })} />,
    "profile-picker": () => <ComponentDemo folder="video/profile-picker" title="ProfilePicker: kim izliyor?" desc="Oklarla gezin, Enter ile seçin. Kilitli profil PIN ister (1234): yanlış kod sarsılır ve söylenir. Profilleri yönet düzenleme kipine geçer."
      view={lazy(() => import("../catalog/video/profile-picker/demo.tsx"), { placeholder: "card" })} />,
    "title-search": () => <ComponentDemo folder="video/title-search" title="TitleSearch: yapım araması" desc="“kuz”, “dalga” ya da “isik” yazın: Türkçe harfler katlanır, sonuçlar yerine kayar. Tür çipleri süzer; sonuç yoksa öneriler gelir."
      view={lazy(() => import("../catalog/video/title-search/demo.tsx"), { placeholder: "card" })} />,
    "pro-video-editor": () => <ComponentDemo folder="video/pro-video-editor" title="ProVideoEditor: profesyonel video düzenleyici" desc="Klasörler'de bir çekime çift tıklayın: Kaynak monitörüne açılır; I / O ile işaretleyip Oynatma kafasına ekle'ye basın. Bir klip seçin: Hız'da rampa ya da dondurma, Renk'te sıcaklık ve gölgeler; Kırpma oynatma kafasındaki kesmeyi gösterir. Ctrl+Z her adımı geri alır."
      view={lazy(() => import("../catalog/video/pro-video-editor/demo.tsx"), { placeholder: "card" })} />,
    "media-bins": () => <ComponentDemo folder="video/media-bins" title="MediaBins: proje klasörleri" desc="Ağaçtan bir klasör ya da A kamerası akıllı koleksiyonunu seçin; aramaya “dalgalr” yazın, bir yazım hatası affedilir. Bir kartı başka klasöre sürükleyin, F2 ile adlandırın, sağ tıkla etiketleyin; çift tıklama ögeyi açar."
      view={lazy(() => import("../catalog/video/media-bins/demo.tsx"), { placeholder: "card" })} />,
    "video-monitor": () => <ComponentDemo folder="video/video-monitor" title="VideoMonitor: kaynak monitörü" desc="Boşluk ya da J-K-L ile oynatın (L'ye yeniden basmak hızlandırır), I ve O ile işaretleyin, oklarla kare kare gidin; zaman koduna 00:00:08:00 yazıp Enter'a basın. Ekle ve Üzerine yaz işaretli aralığı bildirir."
      view={lazy(() => import("../catalog/video/video-monitor/demo.tsx"), { placeholder: "card" })} />,
    "trim-monitor": () => <ComponentDemo folder="video/trim-monitor" title="TrimMonitor: kırpma monitörü" desc="[ çıkan kenarı, ] gireni, \ ikisini (roll) seçer; düğmeler ya da Ctrl / ⌘ + oklar bir kare (Shift ile beş) kırpar. Kullanılan kenar vurgulanır, fark işaretiyle yazılır."
      view={lazy(() => import("../catalog/video/trim-monitor/demo.tsx"), { placeholder: "card" })} />,
    "time-remap-editor": () => <ComponentDemo folder="video/time-remap-editor" title="TimeRemapEditor: hız ve zaman eşleme" desc="Hız hapını yukarı ya da aşağı sürükleyin, anahtarı yana kaydırın, grafiğe çift tıklayıp anahtar ekleyin. Hazır ayarlar rampa, mermi zamanı, dondurma ve ters oynatma yapar; alttaki süre hemen değişir."
      view={lazy(() => import("../catalog/video/time-remap-editor/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/video" topics={TOPICS} kicker="Bileşenler" title="Video deneyimleri" lead="Yayın hizmeti tarzı video oynatıcılar ve göz atma ekranları: dizi ve film oynatıcı, izleme sayfası, ders ve canlı yayın oynatıcıları, kısa video akışı, 360° video; girişi atla, sıradaki bölüm, hâlâ izliyor musun, kaldığın yerden, bölümler, ses ve altyazı, kalite ve yansıt parçaları; vitrin, büyüyen yapım kartları, sıralar, ayrıntı penceresi, profil ekranı ve arama. Hepsi march/av'ın tek oynatıcı denetleyicisi ve VideoPlayer üzerinde; her metin, parça ve hareket sizin, klavye, ekran okuyucu ve azaltılmış hareket dahil." render={RENDER} params={props.params} />
}

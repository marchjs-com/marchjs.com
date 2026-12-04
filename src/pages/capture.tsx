// Capture: the camera, screen recording and live broadcast components on march/capture: one MarchIDE page per
// component (src/topics/capture.ts); each draw function shows the component's card (src/catalog/capture/<name>/:
// demo.tsx, playground.ts). Every card runs on the drawn stand-in camera and screen (march/capture/demo), so nothing
// asks for a device.
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/capture.ts";

export default function CapturePage(props: { params?: { rest?: string } }) {
  // the capture components are their own entries (march/capture, outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "camera": () => <ComponentDemo folder="capture/camera" title="Camera: kamera" desc="Deklanşöre ya da Boşluk'a basın: kare kararır ve galeriye uçar. Kadrandan videoya geçip kaydedin, seride basılı tutun, QR'de kod okunur. G ızgarayı, F çevirmeyi açar; görüntüye dokunmak odaklar."
      view={lazy(() => import("../catalog/capture/camera/demo.tsx"), { placeholder: "card" })} />,
    "story-camera": () => <ComponentDemo folder="capture/story-camera" title="StoryCamera: hikâye kamerası" desc="Kamerayı açın: fotoğraf için dokunun, video için basılı tutun; bırakıp yeniden tutmak klip ekler. Görüntüyü yana kaydırın, yeni süzgeç parmağın altından gelir. Müzik düğmesi şarkı ekler, İleri gözden geçirmeye geçer."
      view={lazy(() => import("../catalog/capture/story-camera/demo.tsx"), { placeholder: "card" })} />,
    "photo-booth": () => <ComponentDemo folder="capture/photo-booth" title="PhotoBooth: fotoğraf kabini" desc="Çekimi başlat'a (ya da Boşluk'a) basın: geri sayım, poz çağrısı ve flaşla her kare yandaki baskıya uçar ve belirir. Yerleşim, çerçeve ve başlık baskıyı hemen değiştirir."
      view={lazy(() => import("../catalog/capture/photo-booth/demo.tsx"), { placeholder: "card" })} />,
    "screen-recorder": () => <ComponentDemo folder="capture/screen-recorder" title="ScreenRecorder: ekran kaydedici" desc="Kaydı başlat'a basın: 3-2-1 sonra çizilmiş ekran ve köşedeki sunucu kaydedilir. Çubukta duraklatın, balonu başka köşeye taşıyın, Durdur'a basın: çekim oynar, İndir bağlantısı hazırdır."
      view={lazy(() => import("../catalog/capture/screen-recorder/demo.tsx"), { placeholder: "card" })} />,
    "broadcast-studio": () => <ComponentDemo folder="capture/broadcast-studio" title="BroadcastStudio: yayın stüdyosu" desc="1–5 ile bir sahneyi önizlemeye alın, Enter ya da Yayına al ile programa geçirin; geçişi Kaydır ya da Yakınlaş yapın. Sanal sette sunucu yeşil perdeden şehrin önüne alınır. Kaplamalar sekmesinde alt bandı yazın; Kaydet ve Yayına geç çalışır."
      view={lazy(() => import("../catalog/capture/broadcast-studio/demo.tsx"), { placeholder: "card" })} />,
    "teleprompter": () => <ComponentDemo folder="capture/teleprompter" title="Teleprompter: okuma ekranı" desc="Oynat'a ya da Boşluk'a basın: metin okuma çizgisinin önünden kayar, o anki paragraf parlar, sahne notları hap olarak görünür. Oklar hızı, + / − yazıyı değiştirir; sürükleyerek yeri elle ayarlayın."
      view={lazy(() => import("../catalog/capture/teleprompter/demo.tsx"), { placeholder: "card" })} />,
    "capture-button": () => <ComponentDemo folder="capture/capture-button" title="CaptureButton: deklanşör" desc="Fotoğraf kipinde dokunun, kare aşağıya düşer. Video kipinde basmak kaydı başlatır: disk kareye döner, halka 10 saniyede dolar. Basılı tut kipinde kısa dokunuş fotoğraf, uzun basış video çeker."
      view={lazy(() => import("../catalog/capture/capture-button/demo.tsx"), { placeholder: "card" })} />,
    "countdown-overlay": () => <ComponentDemo folder="capture/countdown-overlay" title="CountdownOverlay: geri sayım" desc="Zamanlayıcıyla çek'e basın: sayılar girer, halka her adımda boşalır, 0'da flaş patlar ve kare yanına düşer. Sayı girişini çevir ya da sol yapın."
      view={lazy(() => import("../catalog/capture/countdown-overlay/demo.tsx"), { placeholder: "card" })} />,
    "focus-reticle": () => <ComponentDemo folder="capture/focus-reticle" title="FocusReticle: odak karesi" desc="Görüntüye dokunun: kare oraya iner, oturur ve solar. Güneşi sürükleyip pozlamayı değiştirin; kilitli seçeneğinde kare kalır ve etiket görünür."
      view={lazy(() => import("../catalog/capture/focus-reticle/demo.tsx"), { placeholder: "card" })} />,
    "level-indicator": () => <ComponentDemo folder="capture/level-indicator" title="LevelIndicator: su terazisi" desc="Yana eğim kaydırıcısını sıfıra getirin: çizgi düzleşir ve vurgu rengiyle parlar. Öne eğim noktayı oynatır; cihaz kaynağında telefonun algılayıcıları okunur."
      view={lazy(() => import("../catalog/capture/level-indicator/demo.tsx"), { placeholder: "card" })} />,
    "mode-dial": () => <ComponentDemo folder="capture/mode-dial" title="ModeDial: kip kadranı" desc="Bir etikete dokunun, sırayı kaydırın ya da oklara basın: etkin kip ortaya kayar ve noktası altında durur."
      view={lazy(() => import("../catalog/capture/mode-dial/demo.tsx"), { placeholder: "card" })} />,
    "viewfinder-grid": () => <ComponentDemo folder="capture/viewfinder-grid" title="ViewfinderGrid: vizör ızgarası" desc="Türü değiştirin: yeni çizgiler solarak gelir; kare, en büyük ortadaki kareyi gösterir. Belirginlik ve renk seçeneklerden."
      view={lazy(() => import("../catalog/capture/viewfinder-grid/demo.tsx"), { placeholder: "card" })} />,
    "zoom-control": () => <ComponentDemo folder="capture/zoom-control" title="ZoomControl: yakınlaştırma" desc="Bir hapa dokunun, görüntü büyür. Hapı basılı tutup yana sürükleyin: ince ayar kadranı açılır; oklar da çalışır, dokunmatik ekranda iki parmakla sıkıştırın."
      view={lazy(() => import("../catalog/capture/zoom-control/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/capture" topics={TOPICS} kicker="Bileşenler" title="Kamera ve yayın" lead="Kamera, hikâye kamerası, fotoğraf kabini, ekran kaydı ve canlı yayın stüdyosu; deklanşör, geri sayım, odak karesi, su terazisi, kip kadranı, vizör ızgarası ve yakınlaştırma parçaları. Hepsi march/capture üstünde: hiçbir cihaz bir basış olmadan açılmaz, sayfa izin vermiyorsa ya da kamera yoksa çizilmiş yedek görüntü devreye girer; kayıt March'ın tek kaydedicisiyle, geçişler ve sanal set march/vfx ile. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}

// Aygıt ve uygulama: one MarchIDE page per component (src/topics/device.ts); each draw function shows the component's card
// (src/catalog/<category>/<name>/). The components are their own entries (outside the ui barrel): each card is a lazy part.
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/device.ts";

export default function DevicePage(props: { params?: { rest?: string } }) {
  const RENDER: Record<string, () => unknown> = {
    "device-status": () => <ComponentDemo folder="device/device-status" title="DeviceStatus: durum çubuğu" desc="Seçeneklerden pili ve bağlantıyı değiştirin ya da \"bu cihaz\"ı seçin; ayrıntı görünümü hız ve gecikmeyi de yazar."
      view={lazy(() => import("../catalog/device/device-status/demo.tsx"), { placeholder: "card" })} />,
    "spirit-level": () => <ComponentDemo folder="device/spirit-level" title="SpiritLevel: çerçeveyi düz as" desc="Terazinin üstünde sürükleyin ya da ok tuşlarını kullanın, Home düzler; \"cihaz\" bu sitenin izin vermediğini söyler ve denemeyi önerir."
      view={lazy(() => import("../catalog/device/spirit-level/demo.tsx"), { placeholder: "card" })} />,
    "device-compass": () => <ComponentDemo folder="device/device-compass" title="DeviceCompass: gün batımı noktası" desc="Kadranın çevresinde sürükleyin ya da ok tuşlarını kullanın; hedefe dönünce yazı \"tam karşınızda\" olur."
      view={lazy(() => import("../catalog/device/device-compass/demo.tsx"), { placeholder: "card" })} />,
    "wake-lock-toggle": () => <ComponentDemo folder="device/wake-lock-toggle" title="WakeLockToggle: pişirme kipi" desc="Anahtarı açın: sayfa açıkken ekran kararmaz; tarayıcı desteklemiyorsa anahtar nedenini yazar."
      view={lazy(() => import("../catalog/device/wake-lock-toggle/demo.tsx"), { placeholder: "card" })} />,
    "fullscreen-button": () => <ComponentDemo folder="device/fullscreen-button" title="FullscreenButton: fotoğraf kartı" desc="Köşedeki düğmeye basın, Escape ile çıkın; hedefi tüm sayfa yapın."
      view={lazy(() => import("../catalog/device/fullscreen-button/demo.tsx"), { placeholder: "card" })} />,
    "pip-button": () => <ComponentDemo folder="device/pip-button" title="PipButton: yemek videosu" desc="Videoyu başlatıp köşedeki düğmeye basın: video yüzen pencerede sürer; pencereyi kapatınca düğme geri döner."
      view={lazy(() => import("../catalog/device/pip-button/demo.tsx"), { placeholder: "card" })} />,
    "install-prompt": () => <ComponentDemo folder="device/install-prompt" title="InstallPrompt: bitki bakımı uygulaması" desc="Yükle'ye basın (deneme kısa süre sonra yüklendi der) ya da \"iPhone adımları\"nı seçin; \"Yeniden göster\" kartı geri getirir."
      view={lazy(() => import("../catalog/device/install-prompt/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/device" topics={TOPICS} kicker="Bileşenler" title="Aygıt ve uygulama" lead="Pil ve bağlantı, su terazisi ve pusula (hareket algılayıcıları ya da deneme), ekranı açık tutma, tam ekran ve resim içinde resim düğmeleri, uygulamayı yükle. Her biri tarayıcının desteğini sınar, olmayan yerde nedenini söyler. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}

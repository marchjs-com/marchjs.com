// Settings and guidance: the settings kit (march/settings) and guidance (march/guide): one MarchIDE page per component
// (src/topics/settings.ts); each draw function shows the component's card (src/catalog/<category>/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/settings.ts";

export default function SettingsPage(props: { params?: { rest?: string } }) {
  // the settings and guide components are their own entries (outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "settings-page": () => <ComponentDemo folder="settings/settings-page" title="SettingsPage: Mesajlaşma uygulamasının ayarları" desc="“gece”, “ses” ya da “şifre” diye arayın, yandaki bölümlerle atlayın, bir ayarı değiştirip ↺ ile varsayılana döndürün; alttaki bağlantılar bir ayara kayıp onu parlatır ve odaklar."
      view={lazy(() => import("../catalog/settings/settings-page/demo.tsx"), { placeholder: "card" })} />,
    "unsaved-changes-bar": () => <ComponentDemo folder="settings/unsaved-changes-bar" title="UnsavedChangesBar: Profil formu" desc="Adı ya da bir anahtarı değiştirin: çubuk aşağıdan gelir; Kaydet’e ya da Ctrl / ⌘ + S’ye basın. “Sayfadan ayrıl”da Kal’ı seçin: çubuk sallanarak yerini gösterir."
      view={lazy(() => import("../catalog/settings/unsaved-changes-bar/demo.tsx"), { placeholder: "card" })} />,
    "field-reset": () => <ComponentDemo folder="settings/field-reset" title="FieldReset: E-kitap okuma ayarları" desc="Temayı, yazı tipini ya da boyutu değiştirin: yanında ↺ belirir; üstüne gelince varsayılanı söyler, basınca dönerek geri koyar. Geri al açıkken bir bildirim sıfırlamayı geri almayı sunar."
      view={lazy(() => import("../catalog/settings/field-reset/demo.tsx"), { placeholder: "card" })} />,
    "settings-transfer": () => <ComponentDemo folder="settings/settings-transfer" title="SettingsTransfer: Müzik uygulamasının ayarları" desc="Örnek dosyalardan birini seçin ya da bir .json bırakın: hatalı anahtarlar listelenir, her fark bir satırda eski → yeni görünür; istediklerinizi işaretleyip uygulayın, üstteki kartlar değişir."
      view={lazy(() => import("../catalog/settings/settings-transfer/demo.tsx"), { placeholder: "card" })} />,
    "onboarding-checklist": () => <ComponentDemo folder="guide/onboarding-checklist" title="OnboardingChecklist: mağaza kurulumu" desc="Adımların düğmelerine basıp çizilerek işaretlenişini izleyin, isteğe bağlı adımı atlayın, kartı hapa küçültüp yeniden açın; %100'de kutlamayı ve bitiş mesajını görün."
      view={lazy(() => import("../catalog/guide/onboarding-checklist/demo.tsx"), { placeholder: "card" })} />,
    "feature-beacon": () => <ComponentDemo folder="guide/feature-beacon" title="FeatureBeacon: düzenleyicide yenilikler" desc="Atan noktaya basıp ipucunu açın, \"Anladım\" ile kapatın; noktanın köşesini, ipucunun yönünü, görseli ve hedefe asmayı değiştirin, noktaları geri getirin."
      view={lazy(() => import("../catalog/guide/feature-beacon/demo.tsx"), { placeholder: "card" })} />,
    "shortcut-sheet": () => <ComponentDemo folder="guide/shortcut-sheet" title="ShortcutSheet: e-posta kısayolları" desc="Bir alana yazmıyorken ? tuşuna basın, aramaya \"ctrl\" ya da \"arşiv\" yazın; seçeneklerle sayfada gösterin, sütunları daraltın."
      view={lazy(() => import("../catalog/guide/shortcut-sheet/demo.tsx"), { placeholder: "card" })} />,
    "idle-warning": () => <ComponentDemo folder="guide/idle-warning" title="IdleWarning: banka oturumu" desc="Beklemeyi atla ile uyarıyı açın, 10 sn ileri ile geri sayımı ilerletin; oturumda kalın ya da şimdi çıkış yapın."
      view={lazy(() => import("../catalog/guide/idle-warning/demo.tsx"), { placeholder: "card" })} />,
    "session-expired": () => <ComponentDemo folder="guide/session-expired" title="SessionExpired: oturum bitti" desc="Nedeni ve görünümü değiştirin, yeniden girişi deneyin (başarısız da olabilir); üst katmanda Oturumu bitir'e basın."
      view={lazy(() => import("../catalog/guide/session-expired/demo.tsx"), { placeholder: "card" })} />,
    "rate-limit-notice": () => <ComponentDemo folder="guide/rate-limit-notice" title="RateLimitNotice: giriş denemesi" desc="Yanlış parola düğmesine üç kez basın: düğme geri sayım bitene dek bekler, sonra kendiliğinden açılır; görünümü şerit yapın."
      view={lazy(() => import("../catalog/guide/rate-limit-notice/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/settings" topics={TOPICS} kicker="Bileşenler" title="Ayarlar ve rehberlik" lead="Aranabilir ayarlar sayfası, çıkarken uyaran kaydedilmemiş değişiklik çubuğu, varsayılana sıfırlama, ayarları içe / dışa aktarma ve farkı; klavye kısayolu sayfası, hareketsizlik uyarısı, oturum bitti ekranı, bekleme bildirimi, başlangıç listesi ve yeni özellik işareti. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}

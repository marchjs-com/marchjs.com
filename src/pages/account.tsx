// Accounts: sign-in screens, account management and privacy flows (march/account): one MarchIDE page per component
// (src/topics/account.ts); each draw function shows the component's card (src/catalog/account/<name>/).
import { lazy } from "march/lazy";
import { Hub } from "../hub.tsx";
import { ComponentDemo } from "../component-demo.tsx";
import { TOPICS } from "../topics/account.ts";

export default function AccountPage(props: { params?: { rest?: string } }) {
  // the account components are their own entries (outside the ui barrel): each card is a lazy part
  const RENDER: Record<string, () => unknown> = {
    "sign-in-form": () => <ComponentDemo folder="account/sign-in-form" title="SignInForm: ekibe giriş" desc="Parola “parola123” ise giriş olur, değilse hata uyarısı çıkar ve alan seçilir; Caps Lock'u açıp parola yazın, sağlayıcı ve bağlantı düğmelerini deneyin."
      view={lazy(() => import("../catalog/account/sign-in-form/demo.tsx"), { placeholder: "card" })} />,
    "sign-up-form": () => <ComponentDemo folder="account/sign-up-form" title="SignUpForm: hesap oluştur" desc="Bir parola yazın: kurallar tek tek işaretlenir, ölçer dolar; “@ornek.com” ile biten adres alınmış sayılır ve uyarı çıkar."
      view={lazy(() => import("../catalog/account/sign-up-form/demo.tsx"), { placeholder: "card" })} />,
    "forgot-password-form": () => <ComponentDemo folder="account/forgot-password-form" title="ForgotPasswordForm: parola sıfırlama" desc="Gönderince kart “gelen kutuna bak” adımına geçer; yeniden gönder geri sayar, “hata@ornek.com” uyarı verir."
      view={lazy(() => import("../catalog/account/forgot-password-form/demo.tsx"), { placeholder: "card" })} />,
    "verify-email": () => <ComponentDemo folder="account/verify-email" title="VerifyEmail: 6 haneli kod" desc="Doğru kod 246810: yapıştırın ya da yazın; başka bir kod kutuları sallar ve boşaltır, doğrusu onay işaretini gösterir."
      view={lazy(() => import("../catalog/account/verify-email/demo.tsx"), { placeholder: "card" })} />,
    "magic-link-wait": () => <ComponentDemo folder="account/magic-link-wait" title="MagicLinkWait: bağlantı bekleniyor" desc="Zarf süzülür; “Açıldı mı diye sor” açıkken bağlantı üçüncü denetimde açılmış sayılır ve kart başarıya döner."
      view={lazy(() => import("../catalog/account/magic-link-wait/demo.tsx"), { placeholder: "card" })} />,
    "account-switcher": () => <ComponentDemo folder="account/account-switcher" title="AccountSwitcher: kenar çubuğunda hesap ve alan seçimi" desc="Hesap düğmesini açın, oklarla gezinin ya da bir harf yazın, Enter ile geçin: satır kısa bir an meşgul görünür. Seçeneklerden dar ray, arama, başarısız geçiş ve kancaları deneyin."
      view={lazy(() => import("../catalog/account/account-switcher/demo.tsx"), { placeholder: "card" })} />,
    "invite-members": () => <ComponentDemo folder="account/invite-members" title="InviteMembers: ekip ayarlarında üye daveti" desc="Birkaç adres yapıştırın (biri hatalı), rol seçip gönderin: her adresin sonucu gelir, gönderilenler bekleyenlere düşer. Koltuk sayısını düşürüp Gönder'in neden kapandığını görün; bağlantıyı kopyalayın."
      view={lazy(() => import("../catalog/account/invite-members/demo.tsx"), { placeholder: "card" })} />,
    "profile-completion": () => <ComponentDemo folder="account/profile-completion" title="ProfileCompletion: yeni üyenin profil kartı" desc="Bir adımın düğmesine basın: kısa bir bekleyişten sonra adım işaretlenir, halka kayarak dolar ve sıradaki en iyi adım değişir. Hepsi bitince liste katlanır; seçeneklerden çubuğu, ağırlıkları ve hareketi deneyin."
      view={lazy(() => import("../catalog/account/profile-completion/demo.tsx"), { placeholder: "card" })} />,
    "data-export-request": () => <ComponentDemo folder="account/data-export-request" title="DataExportRequest: Veri arşivi isteği" desc="Bir kategoriyi bırak, biçimi seç ve Verilerimi iste'ye bas: çubuk dolar, arşiv 7 gün indirilebilir olur. Seçeneklerden hazır, süresi dolmuş ya da başarısız durumla başla."
      view={lazy(() => import("../catalog/account/data-export-request/demo.tsx"), { placeholder: "card" })} />,
    "delete-account": () => <ComponentDemo folder="account/delete-account" title="DeleteAccount: Tehlike bölgesi" desc="Kutuya SİL yaz, Hesabımı sil'e bas ve onayla: hesap bekleme süresine girer, kalan günler görünür; Silmeyi iptal et ile geri al."
      view={lazy(() => import("../catalog/account/delete-account/demo.tsx"), { placeholder: "card" })} />,
    "age-gate": () => <ComponentDemo folder="account/age-gate" title="AgeGate: Şarap evi kapısı" desc="Doğum tarihini gir: 18 yaşını dolduran dükkânı görür, küçükler engel ekranına düşer. Kipi, yaş sınırını ve hatırlamayı seçeneklerden değiştir; Baştan hatırlananı unutur."
      view={lazy(() => import("../catalog/account/age-gate/demo.tsx"), { placeholder: "card" })} />,
    "terms-accept": () => <ComponentDemo folder="account/terms-accept" title="TermsAccept: Kullanım koşulları" desc="Metni fareyle, dokunarak ya da kutuya tıklayıp klavyeyle sonuna kadar kaydır (ya da Sona kaydır'a bas): okuma çizgisi dolar ve Kabul et açılır."
      view={lazy(() => import("../catalog/account/terms-accept/demo.tsx"), { placeholder: "card" })} />,
  }
  return <Hub section="/account" topics={TOPICS} kicker="Bileşenler" title="Hesap" lead="Giriş, kayıt, parola sıfırlama, e-posta doğrulama ve sihirli bağlantı ekranları; hesap ve çalışma alanı değiştirici, ekip daveti, profil tamamlama; verilerimi indir, hesabı sil, yaş doğrulama ve kaydırarak kabul edilen koşullar. Yalnız arayüz: her eylem sizin kancanız, hiçbir gizli bilgi tutulmaz. Her metin, parça ve hareket sizin." render={RENDER} params={props.params} />
}

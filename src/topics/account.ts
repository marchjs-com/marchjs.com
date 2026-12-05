// The topics of /account (one page each, /account/<slug>): sign-in screens, account management, privacy and legal flows
// on march/account (UI only: every action is a hook, nothing is stored).
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "sign-in-form", title: "Giriş formu", name: "SignInForm", desc: "E-posta ve parola, beni hatırla, parolamı unuttum, Caps Lock uyarısı, sağlayıcı düğmeleri ve e-postayla bağlantı; her eylem bir kanca.", group: "Giriş ekranları" },
  { slug: "sign-up-form", title: "Kayıt formu", name: "SignUpForm", desc: "Ad, e-posta, güç ölçerli ve kuralları yazarken işaretlenen yeni parola, parola tekrarı, koşul onayı ve sağlayıcılar; her eylem bir kanca.", group: "Giriş ekranları" },
  { slug: "forgot-password-form", title: "Parolamı unuttum", name: "ForgotPasswordForm", desc: "E-posta, ardından adresle birlikte “gelen kutuna bak”, geri sayımlı yeniden gönder ve girişe dönüş; her eylem bir kanca.", group: "Giriş ekranları" },
  { slug: "verify-email", title: "E-posta doğrulama", name: "VerifyEmail", desc: "Yapıştırınca dolan, dolunca kendini gönderen 6 haneli kod; yanlışta sallanıp boşalır, yeniden gönder geri sayar, başarıda işaret çıkar.", group: "Giriş ekranları" },
  { slug: "magic-link-wait", title: "Sihirli bağlantı bekleme", name: "MagicLinkWait", desc: "“Bağlantıyı gönderdik” bekleme ekranı: süzülen zarf, e-posta uygulaması düğmeleri, geri sayımlı yeniden gönder, parolaya dönüş, açılınca başarı.", group: "Giriş ekranları" },
  { slug: "account-switcher", title: "Hesap değiştirici", name: "AccountSwitcher", desc: "Oturum açık hesaplar ve çalışma alanları arasında geçiş: plan, okunmamış sayısı, arama, yazarak atlama; ekle ve çıkış kancalarla.", group: "Hesap" },
  { slug: "invite-members", title: "Üye davet et", name: "InviteMembers", desc: "E-posta adreslerini yazıp yapıştırarak rolle davet: geçersizler işaretli, koltuk sınırı, adres başına sonuç, bekleyen davetler ve davet bağlantısı.", group: "Hesap" },
  { slug: "profile-completion", title: "Profil tamamlama", name: "ProfileCompletion", desc: "Profil tamamlanma ölçeri: kayan halka ya da çubuk, ağırlıklı eksik adımlar ve eylemleri, öne çıkan sıradaki adım; %100'de sakin bir kutlama.", group: "Hesap" },
  { slug: "data-export-request", title: "Verilerimi indir", name: "DataExportRequest", desc: "KVKK / GDPR veri indirme: kategoriler boyutlarıyla, JSON · CSV · HTML biçimi, istek, hazırlanıyor, geri sayımlı indirme, süresi dolan ya da başarısız istekler ve geçmiş.", group: "Gizlilik ve yasal" },
  { slug: "delete-account", title: "Hesabı sil", name: "DeleteAccount", desc: "Hesap silmenin tehlike bölgesi: neyin silinip neyin kaldığı, neden ve geri bildirim, yazarak onay, son onay penceresi ve iptal edilebilen bekleme süresi.", group: "Gizlilik ve yasal" },
  { slug: "age-gate", title: "Yaş doğrulama", name: "AgeGate", desc: "İçerikten önce yaş kontrolü: dilin sırasıyla gün · ay · yıl, takvim ya da evet / hayır; artık yıl güvenli hesap, hatırlanan geçiş, çıkışlı engel ekranı.", group: "Gizlilik ve yasal" },
  { slug: "terms-accept", title: "Koşulları kabul et", name: "TermsAccept", desc: "Kaydırarak kabul: okuma çizgisi, sona kaydır düğmesi, sona gelince açılan Kabul et ya da onay kutusu, sürüm, tarih, yazdır ve indir.", group: "Gizlilik ve yasal" },
];

// The topics of /settings (one page each, /settings/<slug>): the settings kit on march/settings and guidance on
// march/guide (shortcut sheet, idle warning, session expired, rate-limit countdown, onboarding checklist, new-feature beacon).
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "settings-page", title: "Ayarlar sayfası", name: "SettingsPage", desc: "Veriden kurulan aranabilir ayarlar ekranı: kaydırmayı izleyen bölüm gezintisi, işaretli kelimelerle arama, bir ayara derin bağlantı, satır başına varsayılana sıfırla.", group: "Ayarlar" },
  { slug: "unsaved-changes-bar", title: "Kaydedilmemiş değişiklik çubuğu", name: "UnsavedChangesBar", desc: "“3 kaydedilmemiş değişikliğiniz var” diyen yapışkan çubuk: Vazgeç ve Kaydet, sayfadan ayrılırken uyarı, Ctrl + S.", group: "Ayarlar" },
  { slug: "field-reset", title: "Varsayılana sıfırla", name: "FieldReset", desc: "Bir alanın yanındaki küçük sıfırla düğmesi: yalnız değer varsayılandan farklıyken görünür, ipucu varsayılanı söyler.", group: "Ayarlar" },
  { slug: "settings-transfer", title: "Ayarları içe / dışa aktar", name: "SettingsTransfer", desc: "Ayarları JSON olarak indir ya da bir dosyadan al: denetlenir, her fark eski → yeni olarak onay kutusuyla gösterilir, seçilenler uygulanır.", group: "Ayarlar" },
  { slug: "onboarding-checklist", title: "Başlangıç listesi", name: "OnboardingChecklist", desc: "\"Başlarken\" kartı: ilerleme halkası, adımlar ve eylemleri, atlama, küçük hapa katlanma ve %100'de sakin bir kutlama.", group: "Rehberlik" },
  { slug: "feature-beacon", title: "Yeni özellik işareti", name: "FeatureBeacon", desc: "Yeni bir özelliğin köşesinde atan nokta: ipucu açar, görülünce gider ve hatırlanır.", group: "Rehberlik" },
  { slug: "shortcut-sheet", title: "Kısayol sayfası", name: "ShortcutSheet", desc: "? ile açılan klavye kısayolları listesi: gruplar, platforma göre tuşlar, arama ve genişliğe sığan sütunlar.", group: "Rehberlik" },
  { slug: "idle-warning", title: "Hareketsizlik uyarısı", name: "IdleWarning", desc: "Bir süre işlem yapılmayınca geri sayım halkasıyla \"Hâlâ orada mısınız?\" diye soran pencere.", group: "Rehberlik" },
  { slug: "session-expired", title: "Oturum sona erdi", name: "SessionExpired", desc: "Süre dolunca, başka yerde girişte ya da erişim kaldırılınca gösterilen, küçük çizimli yeniden giriş ekranı.", group: "Rehberlik" },
  { slug: "rate-limit-notice", title: "Bekleme bildirimi", name: "RateLimitNotice", desc: "\"Çok fazla deneme\" sonrası geri sayan, halka ya da çubukla azalan ve düğmeyi süre dolana dek bekleten bildirim.", group: "Rehberlik" },
];

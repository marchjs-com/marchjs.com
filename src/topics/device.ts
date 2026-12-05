// The topics of /device (one page each, /device/<slug>): march/device components.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "device-status", title: "Pil ve bağlantı", name: "DeviceStatus", desc: "Pil ve bağlantı bir bakışta: sinyal çubukları, bağlantı adı, veri tasarrufu ve pil göstergesi; ayrıntıda hız ve gecikme; tarayıcı söylemiyorsa \"bilinmiyor\".", group: "Durum" },
  { slug: "spirit-level", title: "Su terazisi", name: "SpiritLevel", desc: "Kabarcıklı su terazisi: yuvarlak ya da tüp; kabarcık yüksek tarafa kayar, düzken parlar ve titrer; hareket algılayıcıları ya da sürüklenen deneme.", group: "Algılayıcılar" },
  { slug: "device-compass", title: "Aygıt pusulası", name: "DeviceCompass", desc: "Aygıtın baktığı yöne göre dönen pusula: algılayıcılar ya da sürüklenen deneme; bir hedef yön için \"40° sağa dönün\" der.", group: "Algılayıcılar" },
  { slug: "wake-lock-toggle", title: "Ekranı açık tut", name: "WakeLockToggle", desc: "\"Ekranı açık tut\" anahtarı ya da düğmesi: ekran kilidini tutar, sekme geri gelince yeniden ister, desteklenmeyen yerde nedenini söyler.", group: "Ekran" },
  { slug: "fullscreen-button", title: "Tam ekran düğmesi", name: "FullscreenButton", desc: "Herhangi bir öğe ya da sayfa için tam ekran düğmesi: Escape ve sistem denetimlerini izler, desteklenmeyen yerde kapalı ya da gizli.", group: "Ekran" },
  { slug: "pip-button", title: "Resim içinde resim düğmesi", name: "PipButton", desc: "Bir video için resim içinde resim: video küçük yüzen pencerede sürer; düğme pencerenin kendi kapatmasını izler.", group: "Ekran" },
  { slug: "install-prompt", title: "Uygulamayı yükle", name: "InstallPrompt", desc: "\"Uygulamayı yükle\" kartı, şeridi ya da düğmesi: tarayıcının yükleme olayını tutar, iPhone'da iki adımı gösterir, \"Şimdi değil\"i hatırlar.", group: "Uygulama" },
];

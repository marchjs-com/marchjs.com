// The menu manifest: page descriptions, groups and icons for the side menu and the home page (kept out of start-up:
// the side menu loads it on first idle, test/boot-pages.test.js checks that no start-up piece imports it). A group is one of
// MENU_GROUPS (below): İlk Adımlar, Temel, the component categories, Yöneticiler, Altyapı.
import { activity, appWindow, film, folder, alertCircle, barChart, code, compass, cpu, dashboard, edit, gauge, grid, layers, menu, message, music, heart, palette, play, search, server, sparkles, video, zap, radio, mapPin, clock, bot, tag, phone, book, user, settings } from "march/icons";
import { HOME_STATS } from "./home-stats.gen.ts";

export interface PageMeta { desc: string; group?: string; icon: unknown; /** The day the page first appeared (YYYY-MM-DD), for a page that is not a
 *  component's: it shows "Yeni" for 14 days (new-badge.tsx; a component's day comes from March). */ added?: string }
export const PAGE_META: Record<string, PageMeta> = {
  "/": { desc: "March'a genel bakış", icon: dashboard },
  "/start": { desc: "MarchIDE, CDN'den tek HTML dosyası, ilk bileşen, temalar", group: "İlk Adımlar", icon: zap },
  "/api": { desc: "Her dışa aktarım: imza, parametreler, örnekler, canlı demo", group: "İlk Adımlar", icon: code },
  "/themes": { desc: "15 tema, renkler, yazı, yarıçap, gölge, stil", group: "Temel", icon: palette },
  "/icons": { desc: "SVG ikon seti ve açık kaynak ikon paketleri", group: "Temel", icon: grid },
  "/buttons": { desc: "Button, menü, çip, kopyala, geri al", group: "Eylemler", icon: zap },
  "/text": { desc: "Klavye tuşu, katlanan metin, bölüm etiketi, ipucu", group: "Tipografi", icon: edit },
  "/forms": { desc: "Alanlar, seçiciler, doğrulama, sihirbaz", group: "Formlar", icon: edit },
  "/entry": { desc: "Etiket, @ bahsetme, emoji, hesap makineli sayı, renk paleti, toplu düzenleme tablosu", group: "Formlar", icon: tag },
  "/editors": { desc: "Zengin metin, Markdown, JSON, renk, eğri, zaman çizelgesi, kırpma", group: "Formlar", icon: edit },
  "/data": { desc: "10.000 satırlık tablo, ağaç, pano, adımlar", group: "Veri gösterimi", icon: layers },
  "/big-data": { desc: "DataGrid, TreeView, takvim, Gantt, dosya yöneticisi", group: "Veri gösterimi", icon: grid },
  "/charts": { desc: "Çizgi, çubuk, pasta, saçılım, huni, ağaç, sankey, mum, ağ, harita…", group: "Veri gösterimi", icon: barChart },
  "/location": { desc: "Harita, il / ilçe / mahalle seçici, adres arama, koltuk ve masa seçici", group: "Veri gösterimi", icon: mapPin },
  "/time": { desc: "Geri sayım, sahne zamanlayıcısı, pomodoro, zaman takibi, uygunluk, ortak boş saat, saat dilimi, tekrar kuralı", group: "Veri gösterimi", icon: clock },
  "/app": { desc: "Çevrimdışı şeridi, hata sayfası, güncelleme, kota; yapay zekâ sohbeti, istem, onay; erişilebilirlik paneli, birim seçici", group: "Karmaşık bileşenler", icon: bot },
  "/account": { desc: "Giriş ve kayıt ekranları, parola sıfırlama, e-posta doğrulama, hesap değiştirici, ekip daveti, profil tamamlama, verilerimi indir, hesabı sil, yaş doğrulama, koşullar", group: "Karmaşık bileşenler", icon: user },
  "/settings": { desc: "Ayarlar sayfası, kaydedilmemiş değişiklik çubuğu, varsayılana sıfırla, ayar aktarımı, kısayol sayfası, hareketsizlik uyarısı, oturum bitti, bekleme bildirimi, başlangıç listesi, yeni özellik işareti", group: "Karmaşık bileşenler", icon: settings },
  "/files": { desc: "Dosya gezgini, dosya önizleme, zip görüntüleyici, bırakma alanı, yazdırma önizlemesi, paylaşım sayfası", group: "Karmaşık bileşenler", icon: folder },
  "/device": { desc: "Pil ve bağlantı, su terazisi, pusula, ekranı açık tut, tam ekran, resim içinde resim, uygulamayı yükle", group: "Karmaşık bileşenler", icon: phone },
  "/animated": { desc: "Biçim değiştiren ikon, vektör animasyon, kendini çizen çizgi, şekil dönüşümü, sprite, imleç izi, emoji patlaması, tema anahtarı, görsel etiketleri", group: "Hareket", icon: sparkles },
  "/overlays": { desc: "Dialog, çekmece, toast, komut paleti", group: "Katmanlar", icon: message },
  "/feedback": { desc: "Uyarı, ilerleme, iskelet, boş, hata", group: "Geri bildirim", icon: alertCircle },
  "/animation": { desc: "Tek motor: keyframe, timeline, eğri, global hız ve durdurma", group: "Hareket", icon: film },
  "/text-motion": { group: "Hareket", desc: `${HOME_STATS.animations.text} metin animasyonu: giriş, döngü, süsleme, daktilo, sayaç`, icon: edit },
  "/transitions": { desc: "Rota başına geçiş, geri yönde ters, paylaşılan öğe, RTL", group: "Hareket", icon: layers },
  "/motion/svg": { desc: "Yol çizimi, şekil morph, yol boyunca, kırpma, SVG filtreleri", group: "Hareket", icon: activity },
  "/motion/morph": { desc: "Düğme → diyalog, kart → sayfa, paylaşılan öğe, ikon ve şekil morph", group: "Hareket", icon: layers },
  "/motion/pages": { desc: "Daire, silme, yığın, küp, çevir, perde, panjur, piksel, morph", group: "Hareket", icon: layers },
  "/motion/micro": { desc: "Dalga, mıknatıs, eğim ve katman parallax, yaylı basma, durum morph", group: "Hareket", icon: zap },
  "/motion/scroll": { desc: "Kaydırma zaman çizelgesi, parallax katmanları, yapışkan sahne, ilerleme", group: "Hareket", icon: activity },
  "/motion/lists": { desc: "Ekle / kaldır / sırala FLIP, çıkış kopyası, sırayla giriş", group: "Hareket", icon: grid },
  "/motion": { desc: "Yay, FLIP listeler, parallax, parçacık", group: "Hareket", icon: activity },
  "/messaging": { desc: "Habersiz bileşenler arası türlü kanallar, sekmeler arası", group: "Altyapı", icon: message },
  "/speed": { desc: "Tembel yükleme, ön yükleme ve önbellek: canlı ağ paneli", group: "Altyapı", icon: gauge },
  "/bench": { desc: "React, Vue, Angular, Svelte, Solid, Preact, Lit, Inferno, Marko, ivi, Mithril ve Alpine.js ile (kıyas: saf JavaScript) canlı render ve hız testi", group: "Altyapı", icon: gauge },
  "/network": { desc: "İstek politikaları, middleware, mock, WebSocket, hata kuralları", group: "Altyapı", icon: server },
  "/layout": { desc: "Grid: taşmasız sütunlar, fill ve balance", group: "Yerleşim", icon: grid },
  "/navigation": { desc: "NavSidebar: arama, son kullanılanlar, kategoriler", group: "Gezinme", icon: menu },
  "/workspace": { desc: "Toplu eylem çubuğu, kement ve sürükle bırak, filtre çipleri, A–Z rayı, gruplu liste, arama sonuçları, organizasyon şeması, zihin haritası, içe / dışa aktarma, bento", group: "Veri gösterimi", icon: folder },
  "/reading": { desc: "Hareketli yazı, el çizimi işaret, dipnot, sözlük, spoiler, çeviri, bağlantı önizleme, izinli gömme, kod turu, terminal", group: "Tipografi", icon: book },
  "/touch": { desc: "Kaydırınca eylemler, tek el kipi, hareket ipucu, dokunsal geri bildirim", group: "Gezinme", icon: phone },
  "/overlay": { desc: "Video, resim, SVG, canvas, cam katmanları ve LED pano", group: "Medya", icon: layers },
  "/player": { desc: "Ses ve video oynatıcı, denetimler, şarkı sözleri, altyazı, döküm", group: "Medya", icon: music },
  "/video": { desc: "Dizi, film, ders ve canlı yayın oynatıcıları; girişi atla, sıradaki bölüm, vitrin, yapım kartları ve arama", group: "Medya", icon: video },
  "/media-tools": { desc: "Ortak medya kitaplığı, yükleme ve çevrimdışı indirme, güvenli video gömme, paylaşım boyutları; medya denetçisi, kodek desteği, boyuta sıkıştırma, kalite karşılaştırma, flaş güvenliği", group: "Medya", icon: folder },
  "/capture": { desc: "Kamera, hikâye kamerası, fotoğraf kabini, ekran kaydı ve canlı yayın stüdyosu; deklanşör, geri sayım, odak, su terazisi, yakınlaştırma", group: "Medya", icon: radio },
  "/studio": { desc: "Video ve ses düzenleme, mikser ve müzik araçları: zaman çizelgesi, video düzenleyici, efektler, synth, sıralayıcı, akort", group: "Medya", icon: film },
  "/social": { desc: "Gönderi, akış, hikâye, sohbet, profil, etkinlik", group: "Sosyal", icon: heart },
  "/managers": { desc: "Viewport, rıza (KVKK/GDPR) ve komut yöneticileri", group: "Yöneticiler", icon: cpu },
  "/managers-data": { desc: "Pano, geri al, kaydedilmemiş değişiklik, depolama, önbellek, yapılandırma", group: "Yöneticiler", icon: cpu },
  "/managers-ops": { desc: "Özellik bayrakları, günlük, Web Vitals, hız sınırı", group: "Yöneticiler", icon: cpu },
  "/seo": { desc: "Rota başına head, OG/Twitter, JSON-LD, prerender, sitemap", group: "Altyapı", icon: search },
  "/managers-a11y": { desc: "Katman, odak, kısayol, duyurucu, erişilebilirlik tercihleri, kısayol ipuçları", group: "Yöneticiler", icon: cpu },
  "/managers-env": { desc: "Yöneticiler: boşta, çevrimdışı eşitleme, cihaz, izin, konum, bildirim, sekme, kaydırma, oturum süresi, varlık", group: "Yöneticiler", icon: cpu },
  "/web": { desc: "Hero, menü, fiyatlar, yorumlar, canlı akış, hikâye: web sitesi bileşenleri", group: "Web", icon: layers },
  "/sites": { desc: "Bileşenlerle kurulmuş tam uygulamalar: açılış sayfaları (yakında yönetim paneli, CRM, e-ticaret)", group: "Web tasarım araçları", icon: sparkles },
  "/language": { desc: "$ sinyaller, <For>, bind:, borular, sx, m: prop'ları, askılar", group: "İlk Adımlar", icon: code },
  "/flow": { desc: "Düğüm tabanlı akış: tuval, palet, çalıştır/duraklat/adım, zaman çizelgesi", group: "Karmaşık bileşenler", icon: activity },
  "/ide": { desc: "MarchIDE: bileşen çalışma alanı; önizleme, özellikler, dosyalar, konsol", group: "Karmaşık bileşenler", icon: code },
  "/ide-shell": { desc: "Panel yerleşimi, özellik düzenleyici, araç ve durum çubukları, mini editör", group: "Karmaşık bileşenler", icon: code },
  "/ide-live": { desc: "Mini editör: dosya ağacı, sekmeli editör, ayarlar, konsol, komut paleti", group: "Karmaşık bileşenler", icon: code },
};

/** Menu groups in order: getting started and foundations first, March's component categories (in the order of its
 *  data/components.json), then managers and infrastructure. A page's group must be one of these labels. */
export const MENU_GROUPS: readonly string[] = ["İlk Adımlar", "Temel", "Yerleşim", "Tipografi", "Eylemler", "Formlar", "Veri gösterimi",
  "Geri bildirim", "Katmanlar", "Gezinme", "Medya", "Hareket", "Sosyal", "Web", "Karmaşık bileşenler", "Web tasarım araçları", "Yöneticiler", "Altyapı"];

/** A section of the showcase: the thin rail lists the sections, the side menu shows the groups of one section at a time. */
export interface NavSection {
  id: string;
  label: string;
  /** A shorter name for the rail. */
  short?: string;
  desc: string;
  icon: unknown;
  /** The menu groups (MENU_GROUPS) the section collects, in order. */
  groups: readonly string[];
  /** Pages moved here from a group of another section: listed under this section's first group. */
  pages?: readonly string[];
}
/** The one place that says which menu group belongs to which section (the groups themselves stay MENU_GROUPS). */
export const SECTIONS: readonly NavSection[] = [
  { id: "start", label: "Başla", desc: "Kur, öğren, başvur.", icon: compass, groups: ["İlk Adımlar"] },
  { id: "components", label: "Bileşenler", desc: "Arayüzün yapı taşları.", icon: grid, groups: ["Eylemler", "Formlar", "Veri gösterimi", "Geri bildirim", "Katmanlar", "Gezinme", "Medya", "Sosyal", "Tipografi", "Web"] },
  { id: "look", label: "Görünüm", desc: "Tema, ikon, yerleşim.", icon: palette, groups: ["Temel", "Yerleşim"] },
  { id: "motion", label: "Hareket", desc: "Tek motor: animasyon, geçiş, efekt.", icon: activity, groups: ["Hareket"] },
  { id: "built", label: "Hazır yapılar", short: "Yapılar", desc: "Parçalardan kurulmuş bütünler.", icon: appWindow, groups: ["Karmaşık bileşenler", "Web tasarım araçları"] },
  { id: "infra", label: "Altyapı", desc: "Ekranın arkasındaki her şey.", icon: server, groups: ["Yöneticiler", "Altyapı"] },
];
/** The section of a page: the one that names the page itself, else the one that has its menu group. */
export const sectionOf = (page: { path: string; group?: string | undefined }): NavSection | undefined =>
  SECTIONS.find((s) => s.pages?.includes(page.path)) ?? SECTIONS.find((s) => !!page.group && s.groups.includes(page.group));

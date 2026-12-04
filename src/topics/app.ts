// The topics of /app (one page each, /app/<slug>): the app around the content (offline, errors, updates, quotas), the
// AI assistant's UI (chat, prompts, ghost text, approvals), the accessibility panel and unit pickers, on march/app.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "offline-band", title: "Çevrimdışı şeridi", name: "OfflineBand", desc: "Bağlantı kopunca kayarak gelen ince şerit; bekleyen değişiklikler, yeniden dene ve kısa bir \"yeniden çevrimiçi\".", group: "Uygulama durumları" },
  { slug: "error-page", title: "Hata sayfası", name: "ErrorPage", desc: "404, 500, bakım, çevrimdışı ve erişim yok: hareketli çizim, sonraki adımlar, arama, bakım geri sayımı ve hata ayrıntıları.", group: "Uygulama durumları" },
  { slug: "update-prompt", title: "Güncelleme istemi", name: "UpdatePrompt", desc: "\"Yeni sürüm hazır\": yüzen kart ya da şerit, Yeniden yükle ve Sonra, sürüm, yenilikler ve kurulum ilerlemesi.", group: "Uygulama durumları" },
  { slug: "usage-meter", title: "Kullanım göstergesi", name: "UsageMeter", desc: "Kota göstergesi: çubuk, halka ya da parçalı çubuk; eşiklerde uyarı tonu, kalan miktar, sıfırlanma ve yükseltme.", group: "Uygulama durumları" },
  { slug: "ai-chat", title: "Yapay zekâ sohbeti", name: "AiChat", desc: "Asistan sohbeti: akan Markdown, araç kartları, kaynak çipleri, katlanan düşünme, dallar ve Gönder / Durdur.", group: "Yapay zekâ asistanı" },
  { slug: "prompt-editor", title: "İstem düzenleyici", name: "PromptEditor", desc: "İstem şablonu: değişken çipleri, değişken alanları, kayıtlı şablonlar, token sayacı ve yan yana çıktı sütunları.", group: "Yapay zekâ asistanı" },
  { slug: "ghost-text", title: "Hayalet metin", name: "GhostText", desc: "İmlecin ardında soluk öneri: Tab ya da → alır, Ctrl+→ bir kelime, Escape bırakır; her metin alanına.", group: "Yapay zekâ asistanı" },
  { slug: "action-approval", title: "Eylem onayı", name: "ActionApproval", desc: "\"Asistan şunu yapmak istiyor\" kartı: risk, neyin değişeceği, düzenlenebilir parametreler, onay ve Geri al.", group: "Yapay zekâ asistanı" },
  { slug: "accessibility-panel", title: "Erişilebilirlik paneli", name: "AccessibilityPanel", desc: "Yazı boyutu, aralıklar, okunur yazı tipi, renk filtreleri, okuma cetveli, büyük imleç, hareket ve sesli okuma.", group: "Ayarlar ve seçiciler" },
  { slug: "unit-picker", title: "Birim seçici", name: "UnitPicker", desc: "Ölçü ve para birimi seçici: metrik ve emperyal, her satırda karşılığı, düğmede çevrilmiş miktar.", group: "Ayarlar ve seçiciler" },
];

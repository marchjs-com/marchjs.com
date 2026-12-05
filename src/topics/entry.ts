// The topics of /entry (one page each, /entry/<slug>): rich data entry on march/entry — tags, mentions, emoji, the
// calculator field, colour palettes and bulk editing of records (BulkEditTable: its own entry, on DataGrid).
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "tag-input", title: "Etiket girişi", name: "TagInput", desc: "Tek alanda serbest etiketler: öneriler, yapıştırınca bölme, etiket başına renk, sınır, doğrulama, sürükleyerek sıralama.", group: "Metin" },
  { slug: "mention-input", title: "Bahsetme ve etiket (@ #)", name: "MentionInput", desc: "@ ve # ile imleçte öneri listesi; bahsetmeler yapılı değer olarak tutulur, vurgulanır, bütün silinir.", group: "Metin" },
  { slug: "emoji-picker", title: "Emoji seçici", name: "EmojiPicker", desc: "Tam emoji klavyesi: Türkçe ve İngilizce arama, kategoriler, ten rengi, son kullanılanlar.", group: "Seçiciler" },
  { slug: "calc-input", title: "Hesap makineli sayı", name: "CalcInput", desc: "Alana 249,5*3 ya da 200+18% yazın: canlı sonuç, Enter tutar, Esc bırakır.", group: "Sayılar" },
  { slug: "palette-builder", title: "Renk paleti oluşturucu", name: "PaletteBuilder", desc: "Taban renkten uyum kipleri, kilitle ve karıştır, kontrast tablosu, CSS / JSON / tema dışa aktarımı.", group: "Seçiciler" },
  { slug: "bulk-edit-table", title: "Toplu düzenleme tablosu", name: "BulkEditTable", desc: "Excel'den yapıştır, aralık seç, aşağı doldur, satır ekle / sil, şemayla doğrula, geri al.", group: "Kayıtlar" },
  { slug: "transfer-list", title: "Aktarım listesi", name: "TransferList", desc: "Yan yana iki liste: seçilebilenleri arayıp işaretleyin, seçilenlere taşıyın ve sürükleyerek sıralayın.", group: "Seçim alanları" },
  { slug: "cascader", title: "Kademeli seçim", name: "Cascader", desc: "Ülke → il → ilçe gibi bir yolu sütun sütun açılan panelden seçin; aramayla doğrudan bulun.", group: "Seçim alanları" },
  { slug: "tree-select", title: "Ağaçtan seçim", name: "TreeSelect", desc: "Ağaç açan seçim alanı: tek düğüm ya da üç durumlu onay kutularıyla çoklu seçim, seçilenler chip olarak.", group: "Seçim alanları" },
  { slug: "inline-edit", title: "Yerinde düzenleme", name: "InlineEdit", desc: "Metin olarak görünen değer tıklayınca yerinde düzenleyiciye dönüşür; Enter kaydeder, Esc vazgeçer, kayıt sürerken meşgul, hata altında görünür.", group: "Alan yardımcıları" },
  { slug: "shortcut-recorder", title: "Kısayol kaydedici", name: "ShortcutRecorder", desc: "Bir tuş birleşimini kaydeden alan: tuşlar Kbd olarak görünür, düz harf reddedilir, kayıtlı kısayollarla çakışma uyarılır.", group: "Alan yardımcıları" },
  { slug: "char-counter", title: "Karakter sayacı", name: "CharCounter", desc: "Metin alanının sayacı: \"120 / 280\" ya da dolan halka; sınıra yaklaşınca uyarı, aşınca \"-12\"; emoji ve Türkçe harfler bir kez sayılır.", group: "Alan yardımcıları" },
  { slug: "autosave-indicator", title: "Otomatik kayıt durumu", name: "AutosaveIndicator", desc: "Kendiliğinden kaydeden belgenin durum satırı: kaydedilmemiş, kaydediliyor, \"Kaydedildi · 2 dakika önce\", hata ve Yeniden dene, çevrimdışı.", group: "Alan yardımcıları" },
  { slug: "field-repeater", title: "Tekrarlanan alanlar", name: "FieldRepeater", desc: "\"Bir tane daha ekle\" alan grupları: ekle, çoğalt, kaldır, sürükleyerek ya da oklarla sırala; en az / en çok sınırı ve boş durum.", group: "Alan yardımcıları" },
  { slug: "hold-button", title: "Basılı tutarak onay", name: "HoldButton", desc: "Geri alınamayan işler için basılı tutulan düğme: tutarken dolar, erken bırakınca yaylanır, sonunda titreşim ve onay işareti.", group: "Onay" },
  { slug: "slide-to-confirm", title: "Kaydırarak onay", name: "SlideToConfirm", desc: "Başparmağı sona sürükleyerek onaylama: yazı kaydıkça solar, eşikten önce bırakınca geri döner; klavye ve ekran okuyucu desteği.", group: "Onay" },
  { slug: "popconfirm", title: "Onay balonu", name: "Popconfirm", desc: "Düğmesinin yanında açılan küçük onay sorusu: Vazgeç / Onayla, tehlike tonu, beklerken meşgul, hata panelde kalır.", group: "Onay" },
];

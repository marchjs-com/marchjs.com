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
];

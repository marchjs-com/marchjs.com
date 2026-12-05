// The topics of /reading (one page each, /reading/<slug>): reading and teaching on march/text — kinetic type, text on
// a path, hand-drawn marks, footnotes, glossary tips, spoilers, translations, link previews, consent-gated embeds, code
// walkthroughs and terminal demos.
import type { Topic } from "./types.ts";

export const TOPICS: readonly Topic[] = [
  { slug: "kinetic-text", title: "Hareketli yazı", name: "KineticText", desc: "Daktilo, karışıp yerine oturma, kelime kelime ya da satır satır gelen metin; görününce oynar, baştan sona okunur.", group: "Hareketli yazı" },
  { slug: "text-on-path", title: "Yol üstünde metin", name: "TextOnPath", desc: "Yay, dalga, daire ya da kendi yolun boyunca metin: yerine kayar, bant gibi akar, rozet olarak döner.", group: "Hareketli yazı" },
  { slug: "hand-mark", title: "El çizimi işaret", name: "HandMark", desc: "Görününce kendini çizen alt çizgi, daire, kutu, fosforlu kalem, üstü çizili ve köşeli ayraç.", group: "Hareketli yazı" },
  { slug: "footnote", title: "Dipnot ve yan not", name: "Footnote", desc: "Kelimeye numaralı not: geniş ekranda paragrafın yanında, dar ekranda yerinde açılır; yüzen panel de olur.", group: "Notlar ve sözlük" },
  { slug: "glossary-term", title: "Sözlük terimi", name: "GlossaryTerm", desc: "Üstüne gelince ya da odaklanınca anlamını gösteren kelime; tanımlar uygulamanın tek sözlüğünden.", group: "Notlar ve sözlük" },
  { slug: "spoiler", title: "Sürpriz gizleyici", name: "Spoiler", desc: "Okur isteyene kadar bulanık, şeritli ya da kumlu gizli metin; tıklayınca açılır.", group: "Notlar ve sözlük" },
  { slug: "translated-text", title: "Çevrilmiş metin", name: "TranslatedText", desc: "Okurun dilinde metin ve tek dokunuşla özgünü; çeviri kancası, yükleniyor ve yeniden dene.", group: "Notlar ve sözlük" },
  { slug: "link-preview", title: "Bağlantı önizleme", name: "LinkPreview", desc: "Yapıştırılan bağlantı karta dönüşür: site, başlık, açıklama, görsel; veri kancadan, kendiliğinden ağ yok.", group: "Bağlantı ve gömme" },
  { slug: "consent-embed", title: "İzinli gömme", name: "ConsentEmbed", desc: "Harita, gönderi ya da form tıklanana kadar başka siteden hiçbir şey yüklemez; seçim hatırlanabilir.", group: "Bağlantı ve gömme" },
  { slug: "code-walkthrough", title: "Adım adım kod turu", name: "CodeWalkthrough", desc: "Notlar kayarken kod görünür kalır; her adımın satırları parlar, kod onlara kayar.", group: "Öğretim" },
  { slug: "terminal-demo", title: "Kendi yazan terminal", name: "TerminalDemo", desc: "Komutlarını kendisi yazan, çıktısını basan terminal: görününce başlar, durur, yeniden oynar.", group: "Öğretim" },
];

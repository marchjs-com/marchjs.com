// The topics of /player (one page each, /player/<slug>): titles, one-line descriptions, groups. The section page loads
// only this file; src/topics.ts gathers every section for the menu, MarchIDE and the start-up titles.
// PLANNED holds every page of the audio / video player family; a page is listed (menu, cards, Ctrl+K, MarchIDE) only
// once its slug is in READY: add a slug there in the same change that adds its card (src/catalog/<cat>/<name>/) and
// its draw function (pages/player.tsx), i.e. once March is released with the component.
import type { Topic } from "./types.ts";

const PLANNED: readonly Topic[] = [
  { slug: "play-button", title: "Oynat düğmesi", name: "PlayButton", desc: "Oynat ↔ duraklat simgesi biçim değiştirerek döner; yüklenirken çevresinde halka akar.", group: "Denetimler" },
  { slug: "time-display", title: "Süre göstergesi", name: "TimeDisplay", desc: "Geçen, kalan ya da ikisi; dokununca biçim değişir, canlı yayında CANLI yazar.", group: "Denetimler" },
  { slug: "seekbar", title: "İlerleme çubuğu", name: "Seekbar", desc: "Arabellek, bölümler ve işaretler; üstüne gelince zaman ve küçük resim önizlemesi.", group: "Denetimler" },
  { slug: "volume-control", title: "Ses düzeyi", name: "VolumeControl", desc: "Sessiz, dikey ya da yatay, tekerlekle; %100'ün üstü, mono ve sağ-sol dengesi.", group: "Denetimler" },
  { slug: "speed-control", title: "Oynatma hızı", name: "SpeedControl", desc: "0,25–4×, ince adımlar, ses perdesi korunur; akıllı hız sessizlikleri atlar.", group: "Denetimler" },
  { slug: "knob", title: "Döner düğme", name: "Knob", desc: "Sürükle, tekerlek ya da klavye: ekolayzır bandı, denge, efekt miktarı.", group: "Denetimler" },
  { slug: "jog-wheel", title: "Sarma çarkı", name: "JogWheel", desc: "Çevirerek ileri geri sar; bırakınca atalet ile yavaşlar.", group: "Denetimler" },
  { slug: "audio-player", title: "Ses oynatıcı", name: "AudioPlayer", desc: "Tam, küçük, yapışkan mini, sesli mesaj, plak, kaset; renkler kapaktan gelir.", group: "Oynatıcılar" },
  { slug: "video-player", title: "Video oynatıcı", name: "VideoPlayer", desc: "Aynı denetimler, altyazı, tam ekran, resim içinde resim; çift dokunuşla ±10 sn.", group: "Oynatıcılar" },
  { slug: "playlist", title: "Çalma listesi", name: "Playlist", desc: "Sürükleyerek sırala, karıştır, tekrarla, A-B döngüsü; sıradaki parça.", group: "Oynatıcılar" },
  { slug: "podcast-app", title: "Podcast uygulaması", name: "PodcastApp", desc: "Kütüphane, program, bölüm sayfası, döküm, bölüm başlıkları, sıradakiler ve mini oynatıcı; hepsi hazır.", group: "Oynatıcılar" },
  { slug: "equalizer", title: "Ekolayzır", name: "Equalizer", desc: "3, 5 ya da 10 bant, hazır ayarlar; eğri spektrumun üstünde çizilir.", group: "Oynatıcılar" },
  { slug: "lyrics-view", title: "Şarkı sözleri", name: "LyricsView", desc: "Şarkıyla kayan sözler, kelime kelime vurgu, düet, çeviri ve enstrümantal aralar.", group: "Altyazı ve sözler" },
  { slug: "caption-overlay", title: "Altyazı katmanı", name: "CaptionOverlay", desc: "Kullanıcının kaydedilen altyazı biçimi, iki dilde altyazı, akıllı konum.", group: "Altyazı ve sözler" },
  { slug: "transcript-view", title: "Döküm", name: "TranscriptView", desc: "Konuşmacılar, arama; bir kelimeye tıkla, oraya gider; konuşmayı izler.", group: "Altyazı ve sözler" },
  { slug: "caption-editor", title: "Altyazı düzenleyici", name: "CaptionEditor", desc: "Dalga formu üstünde süreleri sürükle, Boşluk ile eşle, böl, birleştir, her biçimde dışa aktar.", group: "Altyazı ve sözler" },
  { slug: "moment-share", title: "Anı paylaş", name: "MomentShare", desc: "Şu anki saniyeyle bağlantı (#t=1:23): açan oradan dinlemeye başlar.", group: "Paylaşım" },
  { slug: "lyric-card", title: "Söz kartı", name: "LyricCard", desc: "Seçilen dizeler kapak renklerinde bir resim olur.", group: "Paylaşım" },
  { slug: "listen-together", title: "Birlikte dinle", name: "ListenTogether", desc: "Aynı parçayı aynı anda: oynat, duraklat ve sarma herkese gider.", group: "Paylaşım" },
  { slug: "timed-comments", title: "Zamanlı yorumlar", name: "TimedComments", desc: "Dalga formunun üstünde, söylendiği saniyede yorumlar.", group: "Paylaşım" },
  { slug: "caption-settings", title: "Altyazı görünümü", name: "CaptionSettings", desc: "İzleyicinin altyazı biçimi: yazı tipi, boyut, renkler, kutu ve kenar; canlı önizleme, seçim saklanır.", group: "Altyazı ve sözler" },
  { slug: "follow-chip", title: "Şimdiye dön çipi", name: "FollowChip", desc: "Kaydırınca beliren çip: sözlerde, dökümde ya da canlı akışta çalan yere geri götürür.", group: "Altyazı ve sözler" },
  { slug: "karaoke-score", title: "Karaoke puanı", name: "KaraokeScore", desc: "Karaoke puanı: ses perdesi çizgisi, doğruluk, seri, kombo ve oyun sonu özeti.", group: "Oynatıcılar" },
  { slug: "speaker-label", title: "Konuşmacı etiketi", name: "SpeakerLabel", desc: "Altyazı ve dökümde konuşmacının adı: renkli çip ya da etiket, her konuşmacıya kalıcı bir renk.", group: "Altyazı ve sözler" },
];

/** The slugs whose card and page exist (March released with the component): only these are listed. */
const READY: ReadonlySet<string> = new Set<string>([
  "caption-settings", "follow-chip", "karaoke-score", "speaker-label", "play-button", "time-display", "seekbar", "volume-control", "speed-control", "knob", "jog-wheel", "audio-player", "video-player", "playlist", "podcast-app", "lyrics-view", "caption-overlay", "transcript-view", "caption-editor", "moment-share", "lyric-card", "listen-together", "timed-comments",
]);

export const TOPICS: readonly Topic[] = PLANNED.filter((t) => READY.has(t.slug));

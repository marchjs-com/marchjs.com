// Sample shows of the PodcastApp card: two parsed feeds built in code (no network). The audio is our own synthesized
// speech (public/media/podcast-1.wav, podcast-2.wav, 64 s each, with WebVTT transcripts); every episode reuses one of
// the two files, the covers are our own drawings. Dates are relative to now, so "Yeni" marks always have something to show.
import type { PodcastEpisode, PodcastFeed } from "march/av/podcast"

const DAY = 86_400_000
export const MERAK_URL = "/media/merak.xml"
export const KIYI_URL = "/media/kiyi.xml"

const notes = (n: number): string => `Bu bölümde sesin yolculuğunu izliyoruz.\n\n- 0:05 Ayşe ve Mert sesin rengini konuşuyor\n- 0:20 Dalga boyu nedir?\n- 0:45 Kulağın içinde ne olur?\n\nDinleyici sorusu ${n}. bölümde, **0:50** civarında. Kaynaklar: [ses ve dalga](https://example.com/ses).`

function ep(feed: string, n: number, title: string, daysAgo: number, wav: 1 | 2, extra: Partial<PodcastEpisode> = {}): PodcastEpisode {
  return {
    id: `${feed}-${n}`, title, notes: notes(n), summary: `${title}: kısa bir özet.`, published: Date.now() - daysAgo * DAY, duration: 64,
    image: `/media/cover-${((n + 2) % 4) + 1}.jpg`, enclosure: { url: `/media/podcast-${wav}.wav`, type: "audio/wav" }, alternates: [], episode: n, season: 1,
    chapters: [
      { start: 0, title: "Selamlaşma", image: "/media/cover-1.jpg" },
      { start: 20, title: "Ana konu", image: "/media/cover-2.jpg" },
      { start: 45, title: "Sorular ve veda", image: "/media/cover-3.jpg" },
    ],
    transcripts: [{ url: `/media/podcast-${wav}.vtt`, type: "text/vtt", lang: "tr" }],
    persons: [{ name: "Ayşe Demir", role: "Sunucu" }, { name: "Mert Kaya", role: "Konuk" }],
    soundbites: [{ start: 6, duration: 4, title: "Her ses bir dalga" }],
    ...extra,
  }
}

export function sampleFeeds(): PodcastFeed[] {
  const merak: PodcastFeed = {
    url: MERAK_URL, format: "rss", title: "Merak Podcast", author: "Ayşe Demir", language: "tr", categories: ["Bilim", "Eğitim"], image: "/media/cover-4.jpg",
    description: "Sesin, ışığın ve günlük şeylerin ardındaki merak: kısa, anlaşılır, her hafta.",
    funding: [{ url: "https://example.com/destek", text: "Programı destekle" }], persons: [{ name: "Ayşe Demir", role: "Sunucu" }],
    episodes: [
      ep("merak", 6, "Bölüm 6: Sessizlik de bir ses mi?", 1, 1),
      ep("merak", 5, "Bölüm 5: Kulağın içinde", 6, 2),
      ep("merak", 4, "Bölüm 4: Yankı neden olur?", 15, 1),
      ep("merak", 3, "Bölüm 3: Müzik ve matematik", 30, 2),
      ep("merak", 2, "Bölüm 2: Martılar neden bağırır?", 60, 1),
      ep("merak", 1, "Bölüm 1: Ses nasıl yolculuk eder?", 90, 2, { episodeType: "full" }),
      ep("merak", 0, "Fragman: Merak başlıyor", 120, 1, { episodeType: "trailer", duration: 30, chapters: [], notes: "Kısa bir tanıtım. 0:10 sonrası asıl konu.", transcripts: [] }),
    ],
  }
  const kiyi: PodcastFeed = {
    url: KIYI_URL, format: "rss", title: "Kıyıdaki Sesler", author: "Selin Yıldız", language: "tr", categories: ["Toplum", "Sanat"], image: "/media/cover-2.jpg",
    description: "İstanbul kıyılarından sesler, hikâyeler ve sohbetler.",
    funding: [], persons: [{ name: "Selin Yıldız", role: "Yapımcı" }],
    episodes: [
      ep("kiyi", 4, "Vapur düdükleri", 3, 2, { image: "/media/cover-2.jpg" }),
      ep("kiyi", 3, "Balıkçılar ve martılar", 10, 1, { image: "/media/cover-3.jpg" }),
      ep("kiyi", 2, "Gece vardiyası", 40, 2, { image: "/media/cover-1.jpg", episodeType: "bonus" }),
      ep("kiyi", 1, "İlk sezon açılışı", 75, 1, { image: "/media/cover-2.jpg" }),
    ],
  }
  return [merak, kiyi]
}

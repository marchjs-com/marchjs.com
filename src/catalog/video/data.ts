// The video cards' shared data: a small made-up catalogue (titles, seasons, episodes, lessons) over the site's own
// media (public/media: the synthesized 12-second clip "Bir gün", its captions, chapters and thumbnails, and the
// abstract covers). Nothing here is a real show; every name is invented for the demos.
import type { VideoTitle } from "march/components/video/title-card";
import type { StreamSeason } from "march/components/video/stream-player";
import type { CaptionTrackRef } from "march/components/player/caption-overlay";

export const CLIP = "/media/video.webm";
export const TRACKS: CaptionTrackRef[] = [
  { lang: "tr", label: "Türkçe", src: "/media/video.tr.vtt", default: true },
  { lang: "en", label: "English", src: "/media/video.en.vtt" },
];
export const COVERS = ["/media/cover-1.jpg", "/media/cover-2.jpg", "/media/cover-3.jpg", "/media/cover-4.jpg", "/media/dusk.jpg", "/media/hadi-waves.jpg"];

export const TITLES: VideoTitle[] = [
  { id: "kuzey", title: "Kuzey Işığı", image: "/media/cover-2.jpg", preview: CLIP, rating: "13+", seasons: 2, year: 2026, tags: ["Gizem", "Dram"], quality: "4K", match: 97, progress: 0.42,
    synopsis: "Kuzeyde küçük bir fener kasabasında, her gece yanan ışığın kime yol gösterdiğini çözmeye çalışan bir bekçinin hikâyesi." },
  { id: "dalga", title: "Dalga Boyu", image: "/media/hadi-waves.jpg", preview: "/media/hadi-waves.webm", rating: "7+", duration: 5820, year: 2025, tags: ["Belgesel", "Doğa"], quality: "HD", match: 91,
    synopsis: "Okyanusun sesini kaydeden iki kardeş, dalgaların ritminde kayıp bir şarkıyı arıyor." },
  { id: "gun", title: "Bir Gün", image: "/media/dusk.jpg", preview: CLIP, rating: "0+", duration: 720, year: 2026, tags: ["Kısa film"], quality: "HD", match: 88, progress: 0.8,
    synopsis: "Gün doğumundan geceye, tek bir saatin tıkırtısıyla on iki saniyelik bir gün." },
  { id: "halka", title: "Mor Halkalar", image: "/media/cover-4.jpg", rating: "16+", seasons: 1, year: 2024, tags: ["Bilim kurgu", "Gerilim"], quality: "4K", match: 84,
    synopsis: "Gökyüzünde beliren mor halkalar bir şehrin bütün saatlerini durdurur." },
  { id: "geometri", title: "Yeşil Geometri", image: "/media/cover-3.jpg", rating: "7+", duration: 6240, year: 2023, tags: ["Animasyon", "Aile"], match: 79,
    synopsis: "Şekillerden oluşan bir ormanda kaybolan üçgen, eve dönmek için sayıları öğrenir." },
  { id: "alacakaranlik", title: "Alacakaranlık", image: "/media/cover-1.jpg", rating: "18+", seasons: 3, year: 2022, tags: ["Suç", "Dram"], quality: "HD", match: 72,
    synopsis: "Bir liman kentinde gece vardiyası çalışan bir taksicinin bilmediği bir yolcusu vardır." },
];

const ep = (season: number, n: number, title: string, image: string, description: string) => ({
  id: `s${season}e${n}`, number: n, title, subtitle: `S${season} · B${n}`, src: CLIP, image, duration: 12, description,
  skip: [{ start: 0.5, end: 3.5, kind: "intro" as const }], credits: 9, tracks: TRACKS, rating: "13+", descriptors: ["gerilim"],
  chapters: [{ start: 0, end: 4, title: "Gün doğumu" }, { start: 4, end: 8, title: "Öğle" }, { start: 8, end: 12, title: "Gece" }],
  thumbnails: "/media/video-thumbs.vtt",
});

export const SEASONS: StreamSeason[] = [
  { id: 1, title: "Sezon 1", items: [
    ep(1, 1, "Fener", "/media/cover-2.jpg", "Bekçi, fenerin her gece aynı saatte kendiliğinden yandığını fark eder."),
    ep(1, 2, "Mektup", "/media/dusk.jpg", "Kumsala vuran bir şişede, yirmi yıl önce yazılmış bir mektup."),
    ep(1, 3, "Fırtına", "/media/cover-1.jpg", "Kasaba fırtınaya hazırlanırken fenerin ışığı ilk kez söner."),
  ] },
  { id: 2, title: "Sezon 2", items: [
    ep(2, 1, "Dönüş", "/media/cover-3.jpg", "Bekçinin kızı kasabaya döner; feneri o yakmak ister."),
    ep(2, 2, "Halkalar", "/media/cover-4.jpg", "Denizde beliren mor halkalar fenerin ışığını yansıtır."),
  ] },
];

/** Watched part of an episode (0–1), for the progress bars. */
export const WATCHED: Record<string, number> = { s1e1: 1, s1e2: 0.35 };

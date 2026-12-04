// The professional-editing cards' shared data: a short documentary sequence made in code from the site's own media
// (public/media: the synthesized 12-second clip "Bir gün" with its three scenes, the waves clip, the song and the
// abstract covers). Nothing here is a real production; every name is invented for the demos.
import { appUrl } from "march/base";
import { emptyProject, addTrack, addClip, addMedia, addMarker, type Project, type MediaRef } from "march/studio/core";
import type { BinState } from "march/video/pro/bins";

/** The media of the demos: two clips, a song and two pictures. */
export const MEDIA = (): MediaRef[] => [
  { id: "m-day", src: appUrl("media/video.webm"), kind: "video", duration: 12, fps: 25, width: 640, height: 360, name: "Bir gün", meta: { thumb: appUrl("media/dusk.jpg"), camera: "A", scene: "1" } },
  { id: "m-waves", src: appUrl("media/hadi-waves.webm"), kind: "video", duration: 8, fps: 25, name: "Dalgalar", meta: { thumb: appUrl("media/hadi-waves.jpg"), camera: "B", scene: "2" } },
  { id: "m-song", src: appUrl("media/melody.wav"), kind: "audio", duration: 21, name: "Melodi" },
  { id: "m-cover", src: appUrl("media/cover-2.jpg"), kind: "image", name: "Kapak", meta: { thumb: appUrl("media/cover-2.jpg") } },
  { id: "m-title", src: appUrl("media/cover-4.jpg"), kind: "image", name: "Jenerik", meta: { thumb: appUrl("media/cover-4.jpg") } },
];

// a colour label of a bin item (a theme category token: cat-1 … cat-8)
const cat = (n: number): string => `cat-${n}`;

/** Bins: interviews, b-roll, music and a smart collection of A-camera shots. */
export const BINS = (): BinState => ({
  bins: [
    { id: "root", name: "Proje", items: ["m-title"] },
    { id: "b-shots", name: "Çekimler", parent: "root", color: cat(2), items: ["m-day", "sub-dawn"] },
    { id: "b-broll", name: "Ara görüntü", parent: "root", color: cat(5), items: ["m-waves", "m-cover"] },
    { id: "b-music", name: "Müzik", parent: "root", color: cat(7), items: ["m-song"] },
  ],
  items: [
    { id: "m-day", kind: "media", ref: "m-day", name: "Bir gün", label: cat(2), rating: 4, tags: ["gün", "saat"], meta: { camera: "A", scene: "1", take: 3 } },
    { id: "sub-dawn", kind: "subclip", ref: "m-day", name: "Gün doğumu", in: 0, out: 4, rating: 5, meta: { camera: "A", scene: "1" } },
    { id: "m-waves", kind: "media", ref: "m-waves", name: "Dalgalar", label: cat(5), rating: 3, tags: ["deniz"], meta: { camera: "B", scene: "2" } },
    { id: "m-song", kind: "media", ref: "m-song", name: "Melodi", label: cat(7), tags: ["müzik"] },
    { id: "m-cover", kind: "media", ref: "m-cover", name: "Kapak" },
    { id: "m-title", kind: "media", ref: "m-title", name: "Jenerik" },
  ],
  smart: [{ id: "s-a", name: "A kamerası", match: "all", rules: [{ field: "meta.camera", op: "is", value: "A" }] }],
});

/** The documentary sequence: three scenes of "Bir gün", the waves between them, the song under all of it. */
export function editProject(name = "Kısa belgesel"): Project {
  let p = emptyProject({ name, fps: 25, width: 1280, height: 720 });
  for (const m of MEDIA()) p = addMedia(p, m);
  p = addTrack(p, { id: "v2", kind: "video", name: "V2" });
  p = addTrack(p, { id: "v1", kind: "video", name: "V1" });
  p = addTrack(p, { id: "a1", kind: "audio", name: "A1" });
  p = addClip(p, { id: "c-dawn", track: "v1", start: 0, in: 0, out: 4, sourceDuration: 12, source: { media: "m-day" }, name: "Gün doğumu" });
  p = addClip(p, { id: "c-waves", track: "v1", start: 4, in: 1, out: 4, sourceDuration: 8, source: { media: "m-waves" }, name: "Dalgalar" });
  p = addClip(p, { id: "c-night", track: "v1", start: 7, in: 8, out: 12, sourceDuration: 12, source: { media: "m-day" }, name: "Gece" });
  p = addClip(p, { id: "c-song", track: "a1", start: 0, in: 0, out: 11, sourceDuration: 21, source: { media: "m-song" }, name: "Melodi", fadeOut: { length: 2 } });
  p = { ...p, ext: { bins: BINS() } };
  return addMarker(p, { time: 4, label: "Deniz", kind: "chapter" });
}

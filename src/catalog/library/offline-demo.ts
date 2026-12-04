// The offline cards' network: the OfflineManager downloads the site's own synthesized files (public/media) through
// simulatedFetcher, which streams them in chunks at a set speed and answers Range requests, so the ring, the speed,
// pause and resume behave as over a slow connection. Files are saved under their own database and cache names, so the
// demos never mix with an app's real offline files.
import { appUrl } from "march/base";
import { configureOffline, simulatedFetcher } from "march/managers/offline";

/** The media the cards offer: same-origin files, with a title and a poster. */
export const MEDIA = [
  { src: "media/melody.wav", title: "Birlikte söyle", poster: "media/cover-1.jpg", group: "Şarkılar" },
  { src: "media/podcast-1.wav", title: "Podcast · 1. bölüm", poster: "media/cover-2.jpg", group: "Podcast" },
  { src: "media/podcast-2.wav", title: "Podcast · 2. bölüm", poster: "media/cover-3.jpg", group: "Podcast" },
  { src: "media/beat.wav", title: "Ritim", poster: "media/cover-4.jpg", group: "Şarkılar" },
].map((m) => ({ ...m, src: appUrl(m.src), poster: appUrl(m.poster) }));

let speed = 0;
/** Sets the fake network's speed (bytes per second); the manager is configured again only when it changes. */
export function demoNetwork(bytesPerSecond: number): void {
  if (speed === bytesPerSecond) return;
  speed = bytesPerSecond;
  configureOffline({
    dbName: "marchjs-demo-offline", cacheName: "marchjs-demo-offline", maxBytes: 40_000_000,
    fetcher: simulatedFetcher((url) => fetch(url).then((r) => (r.ok ? r.blob() : null)), { bytesPerSecond }),
  });
}

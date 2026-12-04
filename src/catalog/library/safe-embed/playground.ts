import { definePlayground } from "../../spec.ts";

interface Values { source: string; title: string; aspect: string; consent: string; poster: string; thumbnail: boolean; notice: boolean; fallback: string; captions: boolean; motion: boolean }

const URLS: Record<string, string> = {
  youtube: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
  vimeo: "https://vimeo.com/1084537",
  start: "https://youtu.be/aqz-KE-bpKQ?t=1m30s",
  broken: "https://example.com/not-a-video",
};
const ok = (v: Values): boolean => v.source !== "broken";

export default definePlayground<Values>({
  options: [
    // url is required: the IDE's bare component gets the chosen link too
    { key: "source", prop: "url", label: "Bağlantı (url)", default: "youtube",
      options: [{ value: "youtube", label: "YouTube" }, { value: "vimeo", label: "Vimeo" }, { value: "start", label: "1:30'dan" }, { value: "broken", label: "video değil" }],
      toCode: (v) => JSON.stringify(URLS[v as string] ?? URLS.youtube), toProp: (v) => URLS[v as string] ?? URLS.youtube },
    { key: "title", label: "Başlık (title)", default: "Big Buck Bunny", kind: "text" },
    { key: "aspect", label: "Oran (aspect)", default: "1.7778", options: [{ value: "1.7778", label: "16:9" }, { value: "1.3333", label: "4:3" }, { value: "1", label: "1:1" }, { value: "0.5625", label: "9:16" }],
      toCode: { "1.7778": null, "1.3333": "{4 / 3}", "1": "{1}", "0.5625": "{9 / 16}" }, toProp: (v) => Number(v) },
    { key: "consent", label: "İzin (consent)", default: "ask", options: [{ value: "ask", label: "her seferinde" }, { value: "remember", label: "hatırla" }, { value: "always", label: "zaten var" }],
      visibleWhen: ok, toCode: { ask: null } },
    { key: "poster", label: "Afiş (poster)", default: "generated", options: [{ value: "generated", label: "üretilen" }, { value: "plain", label: "düz" }],
      visibleWhen: ok, toCode: { generated: null, plain: "{false}" }, toProp: (v) => (v === "plain" ? false : undefined) },
    { key: "thumbnail", label: "Sağlayıcının görseli (thumbnail)", default: false, visibleWhen: (v) => ok(v) && v.consent === "always" && v.source !== "vimeo",
      toCode: { false: null, true: "\"provider\"" }, toProp: (v) => (v ? "provider" : undefined) },
    { key: "notice", label: "Uyarı (notice)", default: true, visibleWhen: (v) => ok(v) && v.consent !== "always", toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
    { key: "fallback", label: "Oynatma (fallback)", default: "frame", options: [{ value: "frame", label: "burada" }, { value: "link", label: "yeni sekmede" }],
      visibleWhen: ok, toCode: { frame: null } },
    { key: "captions", label: "Altyazı (captions; oynatınca)", default: false, visibleWhen: (v) => ok(v) && v.fallback === "frame" },
    { key: "motion", label: "Hareket (motion)", default: true, visibleWhen: ok, toCode: { true: null, false: "{false}" } },
  ],
});

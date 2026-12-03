import { definePlayground } from "../../spec.ts";
import { sampleFeeds, MERAK_URL } from "./sample.ts";

interface Values { feeds: string; view: string; sort: string; filter: string; newDays: number; search: boolean; sorting: boolean; filtering: boolean; transcript: boolean; chapters: boolean; timestamps: boolean; miniPlayer: string; header: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // MarchIDE's raw <PodcastApp /> gets its shows from here
    { key: "feeds", label: "Programlar (feeds)", default: "two", options: [{ value: "one", label: "tek program" }, { value: "two", label: "iki program" }],
      toProp: (v) => (v === "one" ? sampleFeeds().slice(0, 1) : sampleFeeds()), toCode: { one: "{[feed]}", two: "{feeds}" } },
    { key: "view", label: "Açılış sayfası (view)", default: "shows", options: [{ value: "shows", label: "kütüphane" }, { value: "show", label: "program" }, { value: "episode", label: "bölüm" }, { value: "queue", label: "sıradakiler" }],
      toProp: (v) => (v === "show" ? { page: "show", feed: MERAK_URL } : v === "episode" ? { page: "episode", feed: MERAK_URL, episode: "merak-5" } : v === "queue" ? { page: "queue" } : undefined),
      toCode: { shows: null, show: `{{ page: "show", feed: url }}`, episode: `{{ page: "episode", feed: url, episode: "merak-5" }}`, queue: `{{ page: "queue" }}` } },
    { key: "sort", label: "Sıra (sort)", default: "newest", options: [{ value: "newest", label: "en yeni" }, { value: "oldest", label: "en eski" }], toCode: { newest: null, oldest: `"oldest"` } },
    { key: "filter", label: "Süzgeç (filter)", default: "all", options: [{ value: "all", label: "tümü" }, { value: "unplayed", label: "dinlenmemiş" }, { value: "started", label: "yarım kalan" }], toCode: { all: null, unplayed: `"unplayed"`, started: `"started"` } },
    { key: "newDays", label: "“Yeni” süresi (newDays, gün)", default: 7, options: [{ value: 0, label: "hiç" }, { value: 7, label: "7 gün" }, { value: 30, label: "30 gün" }], toCode: (v) => (v === 7 ? null : `{${v}}`) },
    { key: "search", label: "Arama kutusu (search)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "sorting", label: "Sıralama düğmesi (sorting)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "filtering", label: "Süzgeç düğmesi (filtering)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "transcript", label: "Döküm sekmesi (transcript)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "chapters", label: "Bölüm başlıkları (chapters)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "timestamps", label: "Notlarda zaman damgası (timestamps)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "miniPlayer", label: "Mini oynatıcı (miniPlayer)", default: "on", options: [{ value: "on", label: "açık" }, { value: "cover", label: "kapak renkleri" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "cover" ? { theme: "cover" } : undefined), toCode: { on: null, cover: `{{ theme: "cover" }}`, off: "{false}" } },
    { key: "header", label: "Üst çubuk (header)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

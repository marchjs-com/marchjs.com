import { definePlayground } from "../../spec.ts";

interface Values { group: string; sort: string; sorter: boolean; quota: boolean; persistButton: boolean; clearButton: boolean; compact: boolean; header: boolean; motion: boolean; ownLabels: boolean }

const OWN = { title: "Cihazımdakiler", downloading: "Yolda", saved: "Hazır", emptyTitle: "Henüz bir şey yok", empty: "Bir şarkı ya da bölüm indirin, burada görünür." };

export default definePlayground<Values>({
  options: [
    { key: "group", label: "Grup (group)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "Şarkılar", label: "Şarkılar" }, { value: "Podcast", label: "Podcast" }],
      toProp: (v) => (v === "all" ? undefined : v), toCode: { all: null } },
    { key: "sort", label: "Sıra (sort)", default: "newest", options: [{ value: "newest", label: "en yeni" }, { value: "oldest", label: "en eski" }, { value: "name", label: "ad" }, { value: "size", label: "boyut" }], toCode: { newest: null } },
    { key: "sorter", label: "Sıralama düğmeleri (sorter)", default: true, toCode: { true: null } },
    { key: "header", label: "Başlık ve sayı (header)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
    { key: "quota", label: "Kota çubuğu (quota)", default: true, toCode: { true: null } },
    { key: "persistButton", label: "Kalıcı yap düğmesi (persistButton)", default: true, visibleWhen: (v) => v.quota, toCode: { true: null } },
    { key: "clearButton", label: "Hepsini kaldır (clearButton)", default: false, toCode: { false: null } },
    { key: "compact", label: "Sıkı satırlar (row.variant)", default: false, prop: "row", toCode: { true: `{{ variant: "compact" }}`, false: null }, toProp: (v) => (v ? { variant: "compact" } : undefined) },
    { key: "ownLabels", label: "Kendi metinlerim (labels)", default: false, prop: "labels", toCode: { true: `{${JSON.stringify(OWN)}}`, false: null }, toProp: (v) => (v ? OWN : undefined) },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null } },
  ],
});

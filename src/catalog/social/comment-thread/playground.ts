import { definePlayground } from "../../spec.ts";

interface Values { sort: string; sorts: boolean; maxDepth: number; collapseAfter: number; composer: string; fail: boolean; motion: boolean }

// MarchIDE: the raw CommentThread takes a short comment list and "me" so its composer shows
const comments = JSON.stringify([
  { id: "c1", author: { name: "Ece" }, time: "2026-12-04T09:00:00", body: "Yeni taslak hazır, @Mert bakar mısın?", reactions: [{ emoji: "👍", count: 2 }] },
  { id: "c2", parentId: "c1", author: { name: "Mert" }, time: "2026-12-04T09:20:00", body: "Bakıyorum!" },
]);

export default definePlayground<Values>({
  code: { props: { "bind:comments": "{$comments}", me: "{me}", onSend: "{send}" } },
  options: [
    { key: "sort", label: "Sıralama (sort)", default: "oldest", options: [{ value: "oldest", label: "en eski" }, { value: "newest", label: "en yeni" }, { value: "top", label: "en beğenilen" }],
      toProps: (x) => ({ sort: x, comments: JSON.parse(comments), me: { name: "Deniz" }, onSend: () => {} }) },
    { key: "sorts", label: "Sıralama seçici (sorts)", default: true, toCode: { true: null, false: "{false}" }, toProp: (x) => (x ? undefined : false) },
    { key: "maxDepth", label: "İç içe düzey (maxDepth)", default: 3, options: [1, 2, 3, 4], toCode: (x) => (x === 3 ? null : `{${x}}`) },
    { key: "collapseAfter", label: "Katlanmadan önceki yanıt (collapseAfter)", default: 2, options: [{ value: 1, label: "1" }, { value: 2, label: "2" }, { value: 0, label: "hepsi" }], toCode: (x) => (x === 2 ? null : `{${x}}`) },
    { key: "composer", label: "Yazma alanı (composer)", default: "bottom", options: [{ value: "bottom", label: "altta" }, { value: "top", label: "üstte" }, { value: "none", label: "yok" }], toCode: { bottom: null, top: '"top"', none: "{false}" }, toProp: (x) => (x === "none" ? false : x) },
    { key: "fail", label: "Her ikinci gönderim başarısız", default: false, prop: false },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

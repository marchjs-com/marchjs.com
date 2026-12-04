import { definePlayground } from "../../spec.ts";

interface Values { shape: string; tags: boolean; selections: boolean; chat: boolean; ripples: boolean; smooth: boolean; idle: number; motion: boolean }

// MarchIDE: the raw LiveCursors gets two cursors (ratio units: 0-1 of its area)
const cursors = [{ id: "ayse", name: "Ayşe", x: 0.3, y: 0.4, chat: "Merhaba!" }, { id: "mert", name: "Mert", x: 0.7, y: 0.6, selection: [{ x: 0.55, y: 0.5, width: 0.3, height: 0.2 }] }];

export default definePlayground<Values>({
  code: { props: { cursors: "{$cursors}", onLocalMove: "{(p) => channel.send({ cursor: p })}" } },
  options: [
    { key: "shape", label: "İmleç biçimi (shape)", default: "pointer", options: [{ value: "pointer", label: "ok" }, { value: "caret", label: "metin imleci" }], toProps: (x) => ({ shape: x, cursors }) },
    { key: "tags", label: "Ad etiketi (tags)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "selections", label: "Seçimler (selections)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "chat", label: "İmleç sohbeti (chat)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "ripples", label: "Tıklama halkası (ripples)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "smooth", label: "Yayla süzülme (smooth)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "idle", label: "Solma süresi (idleAfter)", default: 6000, options: [{ value: 2000, label: "2 sn" }, { value: 6000, label: "6 sn" }, { value: 0, label: "hiç" }], prop: "idleAfter", toCode: (x) => (x === 6000 ? null : `{${x}}`) },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

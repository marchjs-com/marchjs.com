import { definePlayground } from "../../spec.ts";

interface Values { view: string; sort: string; rename: boolean; drag: boolean; toolbar: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    // items is required: the IDE's bare component gets a small drive
    { key: "view", label: "Görünüm (view)", default: "grid", options: [{ value: "grid", label: "kutucuk" }, { value: "list", label: "liste" }], toCode: { grid: null },
      toProps: (v) => ({ view: v, items: [{ id: "a", name: "Belgeler", folder: true }, { id: "b", name: "notlar.md", size: 2300 }, { id: "c", name: "foto.jpg", size: 2400000 }] }) },
    { key: "sort", label: "Sıra (sort)", default: "name", options: [{ value: "name", label: "ad" }, { value: "size", label: "boyut" }, { value: "modified", label: "tarih" }], toCode: { name: null } },
    { key: "rename", label: "Yeniden adlandırma (onRename)", default: true, prop: "onRename", toCode: { true: "{rename}", false: null }, toProp: () => undefined },
    { key: "drag", label: "Sürükleyerek taşı (onMove)", default: true, prop: "onMove", toCode: { true: "{move}", false: null }, toProp: () => undefined },
    { key: "toolbar", label: "Yol ve görünüm çubuğu (toolbar)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { items: "{$files}", "bind:folder": "{$folder}" } },
});

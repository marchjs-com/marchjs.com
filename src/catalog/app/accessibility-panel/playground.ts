import { definePlayground } from "../../spec.ts";

interface Values { view: string; sections: string; preview: boolean; speak: boolean; reset: boolean; side: string; motion: string }

const SECTIONS: Record<string, readonly string[] | undefined> = { all: undefined, text: ["text", "reading"], color: ["color", "motion"] };

export default definePlayground<Values>({
  options: [
    { key: "view", label: "Görünüş (view)", default: "inline", options: [{ value: "inline", label: "yerinde" }, { value: "popover", label: "açılır pencere" }, { value: "drawer", label: "yan sayfa" }], toCode: { popover: null } },
    { key: "side", label: "Yan sayfanın kenarı (side)", default: "end", options: [{ value: "end", label: "son" }, { value: "start", label: "baş" }], visibleWhen: (v) => v.view === "drawer", toCode: { end: null } },
    { key: "sections", label: "Gruplar (sections)", default: "all", options: [{ value: "all", label: "hepsi" }, { value: "text", label: "metin ve okuma" }, { value: "color", label: "renk ve hareket" }],
      toProp: (v) => SECTIONS[String(v)], toCode: (v) => (SECTIONS[String(v)] ? `{${JSON.stringify(SECTIONS[String(v)])}}` : null) },
    { key: "preview", label: "Önizleme kartı", default: true, prop: "hide",
      toProp: (v, all) => [...(v ? [] : ["preview"]), ...(all.speak ? [] : ["speak"]), ...(all.reset ? [] : ["reset"])],
      toCode: (v, all) => { const h = [...(v ? [] : ["preview"]), ...(all.speak ? [] : ["speak"]), ...(all.reset ? [] : ["reset"])]; return h.length ? `{${JSON.stringify(h)}}` : null; } },
    { key: "speak", label: "Sesli okuma", default: true, prop: false },
    { key: "reset", label: "\"Tümünü sıfırla\"", default: true, prop: false },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "fade", label: "solarak" }, { value: "rise", label: "yükselerek" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "on" ? true : v), toCode: { on: null, off: "{false}" } },
  ],
});

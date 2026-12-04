import { definePlayground } from "../../spec.ts";

interface Values { speed: number; density: string; avatars: boolean; suggestions: boolean; feedback: boolean; actions: boolean; jump: boolean; name: string; color: string; motion: string }

export default definePlayground<Values>({
  options: [
    // respond is required: the raw component in MarchIDE gets a small local echo streamer (no model, no network)
    { key: "speed", label: "Yanıt hızı (respond: yerel demo akışı)", default: 28, min: 5, max: 120, step: 5, unit: "ms / kelime", prop: "respond",
      toProp: (v) => async function* ({ messages, signal }: { messages: { content: string }[]; signal: AbortSignal }) {
        const words = `"${messages[messages.length - 1]?.content ?? ""}" için yerel bir demo yanıtı: burada gerçek bir model yok.`.split(/(?<=\s)/);
        for (const w of words) { if (signal.aborted) return; yield w; await new Promise((r) => setTimeout(r, Number(v))); }
      },
      toCode: () => "{respond}" },
    { key: "density", label: "Yoğunluk (density)", default: "comfortable", options: [{ value: "comfortable", label: "ferah" }, { value: "compact", label: "sıkı" }], toCode: { comfortable: null } },
    { key: "suggestions", label: "Başlangıç önerileri (suggestions)", default: true,
      toProp: (v) => (v ? ["Kapadokya'da 2 günlük gezi planla", "Faturamı açıkla"] : undefined), toCode: { true: "{[\"Kapadokya'da 2 günlük gezi planla\", \"Faturamı açıkla\"]}", false: null } },
    { key: "avatars", label: "Avatarlar (avatars)", default: false },
    { key: "feedback", label: "Beğen / beğenme (onFeedback)", default: true, toProp: (v) => (v ? () => undefined : undefined), toCode: { true: "{(m, v) => rate(m.id, v)}", false: null } },
    { key: "actions", label: "Mesaj eylemleri: kopyala, yeniden üret, düzenle (actions)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "jump", label: "\"En yeniye git\" düğmesi (jump)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "name", label: "Asistanın adı (name)", default: "Rota", kind: "text", toProp: (v) => (v || "Rota"), toCode: (v) => JSON.stringify(String(v || "Rota")) },
    { key: "color", label: "Renk (color)", default: "", options: [{ value: "", label: "vurgu" }, { value: "brand-purple", label: "mor" }, { value: "brand-green", label: "yeşil" }, { value: "brand-orange", label: "turuncu" }],
      toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "nowords", label: "kelimeler belirmesin" }, { value: "nocaret", label: "imleç yok" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "nowords" ? { words: false } : v === "nocaret" ? { caret: false } : true), toCode: { on: null, off: "{false}", nowords: "{{ words: false }}", nocaret: "{{ caret: false }}" } },
  ],
});

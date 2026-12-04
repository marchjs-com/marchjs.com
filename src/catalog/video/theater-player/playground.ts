import { definePlayground } from "../../spec.ts";
import { VIDEOS, type TheaterPlayerValues } from "./demo.tsx";

const part = (key: keyof TheaterPlayerValues & string, label: string) => ({ key, label, default: true, prop: "parts", toCode: { true: null, false: `{{ ${key}: false }}` } });

// every option writes a prop of TheaterPlayer; the raw component in MarchIDE gets the demo videos
export default definePlayground<TheaterPlayerValues>({
  options: [
    { key: "theater", label: "Sinema modu (theater)", default: false, toCode: { true: "", false: null }, toProps: (v) => ({ items: VIDEOS, theater: v }) },
    { key: "autoplay", label: "Otomatik oynat (autoplay)", default: true, toCode: { true: null, false: "{false}" } },
    part("chapters", "Bölüm başlıkları (parts.chapters)"),
    part("queue", "Kuyruk (parts.queue)"),
    part("comments", "Zamanlı yorumlar (parts.comments)"),
    part("marks", "Yorum işaretleri (parts.marks)"),
    part("upNext", "Sonda sıradaki (parts.upNext)"),
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

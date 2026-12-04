import { definePlayground } from "../../spec.ts";
import type { LivePlayerValues } from "./demo.tsx";

// every option writes a prop of LivePlayer; the raw component in MarchIDE gets the site's clip as the stream
export default definePlayground<LivePlayerValues>({
  options: [
    { key: "live", label: "Canlı (live)", default: true, toCode: { true: "", false: null }, toProps: (v) => ({ src: "/media/video.webm", title: "Gece konseri", live: v }) },
    { key: "viewers", label: "İzleyici sayısı (viewers)", default: true, toCode: { true: "{$watching}", false: null }, toProp: (v) => (v ? 1240 : undefined) },
    { key: "chat", label: "Sohbet (messages)", default: true, prop: "messages", toCode: { true: "{$chat}", false: null },
      toProp: (v) => (v ? [{ id: "0", text: "Yayın başladı!", time: Date.now(), senderName: "HADİ" }] : undefined) },
    { key: "composer", label: "Yazma alanı (onSend)", default: true, prop: "onSend", toCode: { true: "{send}", false: null }, visibleWhen: (v) => v.chat, toProp: (v) => (v ? () => {} : undefined) },
    { key: "badge", label: "CANLI rozeti (parts.badge)", default: true, prop: "parts", toCode: { true: null, false: "{{ badge: false }}" } },
    { key: "goLive", label: "Canlıya dön (parts.goLive)", default: true, prop: "parts", toCode: { true: null, false: "{{ goLive: false }}" } },
    { key: "behindAt", label: "Geride sayılma (behindAt)", default: 3, min: 1, max: 10, step: 1, unit: "sn", toCode: (v) => `{${v}}` },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

import { definePlayground } from "../../spec.ts";
import type { BroadcastStudioValues } from "./demo.tsx";

export default definePlayground<BroadcastStudioValues>({
  options: [
    { key: "transitions", label: "vfx geçişleri (transitions)", default: true, toCode: { true: "{[{ id: \"slide\", label: \"Kaydır\", transition: slide() }]}", false: null }, toProps: () => ({ demo: true }) },
    { key: "virtualSet", label: "Sanal set (keyer)", default: true, prop: "keyer", toCode: { true: "{chromaKey({ bg: \"input\", background: \"set\" })}", false: null }, toProp: () => undefined },
    { key: "previewMonitor", label: "Önizleme monitörü (previewMonitor)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "panel", label: "Yan panel (panel)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "nameTags", label: "Ad etiketleri (nameTags)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "lowerThird", label: "Alt bant (lowerThird)", default: true, toCode: { true: "{{ name: \"Ayşe Yılmaz\", title: \"Sunucu\" }}", false: null }, toProp: (v) => (v ? { name: "Ayşe Yılmaz", title: "Sunucu" } : undefined) },
    { key: "ticker", label: "Kayan yazı (ticker)", default: true, toCode: { true: "\"Canlı yayındayız\"", false: null }, toProp: (v) => (v ? "Canlı yayındayız" : undefined) },
    { key: "logo", label: "Logo (logo)", default: true, toCode: { true: "\"HADİ\"", false: null }, toProp: (v) => (v ? "HADİ" : undefined) },
    { key: "goLive", label: "Yayına geç (onGoLive)", default: true, prop: "onGoLive", toCode: { true: "{(stream, to) => publish(stream, to)}", false: null }, toProp: (v) => (v ? () => () => {} : undefined) },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

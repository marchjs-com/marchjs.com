import { definePlayground } from "../../spec.ts";
import { REELS, type ReelsFeedValues } from "./demo.tsx";

const off = (key: keyof ReelsFeedValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of ReelsFeed; the raw component in MarchIDE gets the demo reels
export default definePlayground<ReelsFeedValues>({
  options: [
    { ...off("actions", "Yan eylemler (actions)"), toProps: (v: unknown) => ({ items: REELS, height: "36rem", actions: v }) },
    off("author", "Yazar satırı (author)"),
    off("caption", "Açıklama (caption)"),
    off("music", "Müzik satırı (music)"),
    off("progress", "İlerleme çizgisi (progress)"),
    off("doubleTapLike", "Çift dokun beğen (doubleTapLike)"),
    off("loop", "Döngü (loop)"),
    off("muteButton", "Ses düğmesi (muteButton)"),
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" }, toProp: (v) => (v ? undefined : false) },
  ],
});

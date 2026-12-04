import { definePlayground } from "../../spec.ts";
import type { ModeDialValues } from "./demo.tsx";

export default definePlayground<ModeDialValues>({
  options: [
    { key: "set", label: "Kipler (options)", default: "camera", prop: "options", options: [{ value: "camera", label: "kamera" }, { value: "story", label: "hikâye" }],
      toCode: { camera: '{[{ value: "video", label: "Video" }, { value: "photo", label: "Fotoğraf" }, { value: "portrait", label: "Portre" }]}', story: '{[{ value: "hold", label: "Hikâye" }, { value: "photo", label: "Fotoğraf" }]}' },
      toProps: (v) => ({ value: "photo", options: v === "story" ? [{ value: "hold", label: "Hikâye" }, { value: "photo", label: "Fotoğraf" }, { value: "video", label: "Video" }] : [{ value: "video", label: "Video" }, { value: "photo", label: "Fotoğraf" }, { value: "portrait", label: "Portre" }] }) },
    { key: "dot", label: "Nokta (dot)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "label", label: "Grup adı (label)", default: "", kind: "text", toProp: (v) => (v || undefined), toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "motion", label: "Hareket (motion)", default: true, toProp: (v) => (v ? undefined : false), toCode: { true: null, false: "{false}" } },
  ],
});

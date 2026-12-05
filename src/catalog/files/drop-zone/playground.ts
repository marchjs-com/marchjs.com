import { definePlayground } from "../../spec.ts";

interface Values { size: string; accept: string; text: boolean; page: boolean; browse: boolean; motion: boolean }

export default definePlayground<Values>({
  options: [
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "md", label: "geniş alan" }, { value: "sm", label: "tek satır" }], toCode: { md: null } },
    { key: "accept", label: "Kabul edilen (accept)", default: "", options: [{ value: "", label: "her dosya" }, { value: "image/*", label: "yalnız görsel" }, { value: ".pdf,.txt", label: "PDF ve metin" }],
      toProp: (v) => v || undefined, toCode: (v) => (v ? JSON.stringify(v) : null) },
    { key: "text", label: "Metin ve bağlantı (onText, onUrl)", default: true, prop: "onUrl", toCode: { true: "{addLink}", false: null }, toProp: () => undefined },
    { key: "page", label: "Tüm sayfa bırakma alanı (page)", default: false, toCode: { true: "", false: null } },
    { key: "browse", label: "Gözat düğmesi (browse)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Hareket (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { onFiles: "{upload}" } },
});

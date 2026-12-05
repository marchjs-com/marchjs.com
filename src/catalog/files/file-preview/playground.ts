import { definePlayground } from "../../spec.ts";

interface Values { sample: string; header: boolean; download: boolean; rows: number }

export default definePlayground<Values>({
  options: [
    // file is required: the IDE's bare component previews a small note
    { key: "sample", label: "Örnek dosya (file)", default: "csv", kind: "chips", prop: "file",
      options: [{ value: "md", label: "not (.md)" }, { value: "json", label: "JSON" }, { value: "csv", label: "CSV" }, { value: "code", label: "kod (.tsx)" }, { value: "image", label: "görsel" }, { value: "bin", label: "bilinmeyen" }],
      toCode: () => "{$picked}", toProp: () => ({ name: "notlar.md", text: "# Merhaba\n\nBir not." }) },
    { key: "header", label: "Başlık ve İndir (header)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "download", label: "İndir düğmesi (download)", default: true, toCode: { true: null, false: "{false}" }, visibleWhen: (v) => v.header },
    { key: "rows", label: "Tablo satırı (rows)", default: 100, min: 3, max: 100, step: 1, toCode: (v) => (v === 100 ? null : `{${v}}`), visibleWhen: (v) => v.sample === "csv" },
  ],
});

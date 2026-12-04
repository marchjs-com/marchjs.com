import { definePlayground } from "../../spec.ts";

// sample data the raw component in MarchIDE gets through `triggers` (a list with functions: given by toProp)
export const PEOPLE = ["Ayşe Yılmaz", "Ali Kaya", "Bora Can", "Deniz Ak", "Elif Şahin", "Emre Öz", "Zeynep Aydın"].map((label, i) => ({ id: i + 1, label, hint: `@${label.split(" ")[0]!.toLocaleLowerCase("tr")}` }));
export const TAGS = ["haber", "tasarım", "yazılım", "etkinlik", "duyuru", "hadi"].map((label) => ({ id: label, label }));
/** People come from a "server" (300 ms), topics from a static list. */
export const findPeople = (q: string) => new Promise<typeof PEOPLE>((r) => setTimeout(() => r(PEOPLE.filter((p) => p.label.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")))), 300));
export const triggersFor = (which: string, tagColor: string) => [
  { char: "@", search: findPeople },
  ...(which === "both" ? [{ char: "#", items: TAGS, color: tagColor || undefined }] : []),
];

type V = { triggers: string; tagColor: string; highlight: boolean; suffix: string; motion: boolean; rows: number; autosize: boolean; placeholder: string; disabled: boolean };

export default definePlayground<V>({
  options: [
    { key: "triggers", label: "Tetikleyiciler (triggers)", default: "both", options: [{ value: "both", label: "@ kişiler + # konular" }, { value: "people", label: "yalnız @ kişiler" }],
      toProp: (v, all) => triggersFor(v as string, all.tagColor), toCode: { both: "{[{ char: \"@\", search: findPeople }, { char: \"#\", items: topics }]}", people: "{[{ char: \"@\", search: findPeople }]}" } },
    { key: "tagColor", label: "# belirteç rengi (triggers › color)", default: "brand-green", prop: false, visibleWhen: (v) => v.triggers === "both",
      options: [{ value: "", label: "vurgu" }, { value: "brand-green", label: "yeşil" }, { value: "brand-orange", label: "turuncu" }, { value: "info", label: "mavi" }] },
    { key: "highlight", label: "Vurgu katmanı (highlight)", default: true },
    { key: "suffix", label: "Belirteçten sonra (suffix)", default: " ", options: [{ value: " ", label: "boşluk" }, { value: "", label: "hiçbir şey" }], toCode: { " ": null, "": '""' } },
    { key: "motion", label: "Belirme hareketi (motion)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "rows", label: "Satır (rows)", default: 3, options: [2, 3, 5], toCode: (v) => (v === 3 ? null : `{${v}}`) },
    { key: "autosize", label: "İçerikle büyü (autosize)", default: true },
    { key: "placeholder", label: "Yer tutucu (placeholder)", default: "Bir şey yaz… @ ile birini an, # ile konu ekle", kind: "text" },
    { key: "disabled", label: "Devre dışı (disabled)", default: false },
  ],
});

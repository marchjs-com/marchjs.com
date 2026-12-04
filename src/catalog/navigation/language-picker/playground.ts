import { definePlayground } from "../../spec.ts";

interface Values { variant: string; recent: number; trigger: string; names: string; order: string; flags: boolean; size: string; placement: string; icon: boolean; label: string }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm", default: "menu", options: [{ value: "menu", label: "menü (üst çubuk)" }, { value: "select", label: "seçim kutusu" }, { value: "list", label: "bağlantı satırı (altbilgi)" }, { value: "search", label: "aranabilir liste" }] },
    { key: "recent", label: "Son seçilenler üstte (recent)", default: 3, min: 0, max: 5, step: 1, visibleWhen: (v) => v.variant === "search", toCode: (v) => (v === 3 ? null : `{${v}}`) },
    { key: "trigger", label: "Düğmede", default: "code", options: [{ value: "code", label: "kod (TR)" }, { value: "name", label: "ad (Türkçe)" }, { value: "icon", label: "yalnız ikon" }], visibleWhen: (v) => v.variant === "menu" },
    { key: "names", label: "Dil adları", default: "both", options: [{ value: "both", label: "kendi adı + geçerli dilde" }, { value: "native", label: "yalnız kendi adı" }, { value: "local", label: "geçerli dilde" }] },
    { key: "order", label: "Sıra", default: "given", options: [{ value: "given", label: "verildiği gibi" }, { value: "name", label: "ada göre" }] },
    { key: "flags", label: "Bayraklar", default: false, visibleWhen: (v) => v.variant !== "select" },
    { key: "size", label: "Boyut", default: "md", options: ["sm", "md", "lg"], visibleWhen: (v) => v.variant !== "select" },
    { key: "placement", label: "Menünün yönü", default: "bottom-end", options: ["bottom-end", "bottom-start", "top-end", "top-start"], visibleWhen: (v) => v.variant === "menu" || v.variant === "search" },
    { key: "icon", label: "Küre ikonu", default: true, visibleWhen: (v) => v.variant === "menu" || v.variant === "search" },
    { key: "label", label: "Erişilebilir ad (label)", default: "", kind: "text" },
  ],
});

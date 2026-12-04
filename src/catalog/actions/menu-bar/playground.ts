// type-only import: the spec is plain data
import type { PlaygroundSpec } from "../../spec.ts";

export interface MenuBarValues { menus: readonly unknown[]; label: string; size: string; motion: string; mnemonics: boolean; hoverDelay: number }

// the menus are plain data (labels, shortcuts, checks, a submenu), so the raw MenuBar in MarchIDE takes them as they
// are; demo.tsx gives each entry what it does (onSelect) and a check that follows a signal
const EDITOR = [
  { label: "Dosya", items: [{ label: "Yeni", shortcut: "mod+n" }, { label: "Aç…", shortcut: "mod+o" }, "-", { label: "Dışa aktar", items: [{ label: "PNG" }, { label: "JPEG" }, { label: "PDF" }] }] },
  { label: "Düzen", items: [{ label: "Geri al", shortcut: "mod+z" }, { label: "Yinele", shortcut: "shift+mod+z" }, "-", { label: "Kes", shortcut: "mod+x" }, { label: "Kopyala", shortcut: "mod+c" }, { label: "Yapıştır", shortcut: "mod+v" }] },
  { label: "Görünüm", items: [{ label: "Cetveller", checked: true }, { label: "Izgara", checked: false }, "-", { label: "Yakınlaştır", shortcut: "mod+=" }] },
  { label: "Yardım", items: [{ label: "Kısayollar" }, { label: "Hakkında" }] },
]
const SHOP = [
  { label: "Mağaza", items: [{ label: "Ürünler" }, { label: "Siparişler" }, { label: "Kategoriler", items: [{ label: "Giyim" }, { label: "Ev" }, { label: "Kitap", items: [{ label: "Roman" }, { label: "Çizgi roman" }] }] }] },
  { label: "Raporlar", items: [{ label: "Günlük" }, { label: "Aylık" }] },
  { label: "Ayarlar", items: [{ label: "Bildirimler", checked: true }, { label: "Karanlık tema", checked: false }] },
]

const spec: PlaygroundSpec<MenuBarValues> = {
  options: [
    // menus is required: the raw component in MarchIDE gets these defaults
    { key: "menus", label: "Menüler (menus)", default: EDITOR, options: [{ value: EDITOR, label: "düzenleyici" }, { value: SHOP, label: "mağaza paneli (iç içe alt menü)" }] },
    { key: "label", label: "Ad (label)", default: "Menü çubuğu", kind: "text" },
    { key: "size", label: "Boyut (size)", default: "sm", kind: "segmented", options: [{ value: "sm", label: "küçük" }, { value: "md", label: "orta" }] },
    { key: "motion", label: "Panel hareketi (motion)", default: "scale", kind: "segmented", options: [{ value: "scale", label: "ölçek" }, { value: "fade", label: "solma" }, { value: "rise", label: "yükselme" }, { value: "none", label: "yok" }] },
    { key: "mnemonics", label: "Alt + ilk harf (mnemonics)", default: true },
    { key: "hoverDelay", label: "Alt menü gecikmesi (hoverDelay)", default: 120, min: 0, max: 800, step: 20, unit: "ms" },
  ],
};
export default spec;

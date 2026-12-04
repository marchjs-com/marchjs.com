import { definePlayground } from "../../spec.ts";
import { el } from "../../playground-el.ts";

interface Values { content: string; leading: boolean; trailing: string; full: string; fullAt: number; destructive: boolean; haptic: boolean; motion: boolean; menu: boolean; group: boolean; disabled: boolean }

// MarchIDE's raw <SwipeActions>: the actions are built from these options (labels only: an icon needs an import)
const leadingOf = (on: unknown) => (on ? [{ label: "Okundu", color: "brand-blue" }, { label: "Sabitle", color: "brand-orange", keepOpen: true }] : undefined);
const trailingOf = (n: unknown, v: Values) => [{ label: "Sil", destructive: v.destructive, ...(v.destructive ? {} : { color: "neutral" }) }, { label: "Arşivle", color: "brand-green" }, { label: "İşaretle", color: "brand-purple" }].slice(0, Number(n));
const trailingCode = (n: unknown, v: Values): string => {
  const all = [`{ label: "Sil", icon: trash${v.destructive ? ", destructive: true" : ""}, onSelect: remove }`, `{ label: "Arşivle", icon: inbox, onSelect: archive }`, `{ label: "İşaretle", icon: flag, onSelect: flagIt }`];
  return `{[${all.slice(0, Number(n)).join(", ")}]}`;
};

export default definePlayground<Values>({
  options: [
    { key: "leading", label: "Baştaki eylemler (okundu, sabitle)", default: true, toProp: leadingOf,
      toCode: { true: '{[{ label: "Okundu", icon: check, onSelect: markRead }, { label: "Sabitle", icon: pin, keepOpen: true, onSelect: pinIt }]}', false: null } },
    { key: "trailing", label: "Sondaki eylem sayısı", default: "2", options: [{ value: "1", label: "1" }, { value: "2", label: "2" }, { value: "3", label: "3" }], toProp: trailingOf, toCode: trailingCode },
    { key: "destructive", label: "Sil: yıkıcı (kırmızı)", default: true, prop: "trailing", toProp: (_x, v) => trailingOf(v.trailing, v), toCode: (_x, v) => trailingCode(v.trailing, v) },
    { key: "full", label: "Tam kaydırma (en dıştaki eylem)", default: "both", options: [{ value: "both", label: "iki yan" }, { value: "leading", label: "baş" }, { value: "trailing", label: "son" }, { value: "off", label: "yok" }],
      toProp: (x) => (x === "off" ? false : x === "both" ? true : x), toCode: { both: null, leading: '"leading"', trailing: '"trailing"', off: "{false}" } },
    { key: "fullAt", label: "Tam kaydırma eşiği", default: 0.6, min: 0.3, max: 0.9, step: 0.05, visibleWhen: (v) => v.full !== "off", toCode: (x) => (x === 0.6 ? null : `{${String(x)}}`) },
    { key: "haptic", label: "Tam kaydırmada titreşim", default: true, visibleWhen: (v) => v.full !== "off", toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Yerine oturma hareketi", default: true, toCode: { true: null, false: "{false}" } },
    { key: "menu", label: "Klavye menüsü (⋯)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "group", label: "Aynı anda tek satır açık", default: true, toProp: (on) => (on ? "default" : false), toCode: { true: null, false: "{false}" } },
    { key: "disabled", label: "Kapalı", default: false },
    // the row inside (children): the first row's text here, a plain row in MarchIDE's raw component
    { key: "content", label: "İlk satırın metni", default: "Cumartesi koşusu için rota", kind: "text", prop: "children", toProp: (x) => el("div", "", String(x)),
      toCode: (x) => `<ListRow lead={mail} title="Elif Yılmaz" sub="${String(x).replace(/"/g, "&quot;")}" />` },
  ],
});

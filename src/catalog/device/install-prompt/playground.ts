import { definePlayground } from "../../spec.ts";

interface Values { variant: string; demo: string; benefits: boolean; icon: boolean }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "card", options: [{ value: "card", label: "kart" }, { value: "band", label: "şerit" }, { value: "button", label: "düğme" }], toCode: { card: null } },
    { key: "demo", label: "Deneme durumu (demo)", default: "available", options: [{ value: "available", label: "yüklenebilir" }, { value: "ios", label: "iPhone adımları" }] },
    { key: "benefits", label: "Yararlar listesi (benefits)", default: true, toCode: { true: "{[\"Çevrimdışı açılır\", \"Ana ekranda simgesi olur\"]}", false: null },
      toProp: (v) => (v ? ["Çevrimdışı açılır", "Ana ekranda simgesi olur"] : undefined), visibleWhen: (v) => v.variant === "card" },
    { key: "icon", label: "Uygulama simgesi (icon)", default: true, toCode: { true: "\"/icon-192.png\"", false: null }, toProp: () => undefined, visibleWhen: (v) => v.variant !== "button" },
  ],
  code: { props: { appName: "\"Yaprak\"" } },
});

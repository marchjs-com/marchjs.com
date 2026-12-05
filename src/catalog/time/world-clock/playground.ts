import { definePlayground } from "../../spec.ts";

interface Values { variant: string; layout: string; hour12: string; seconds: boolean; editable: boolean }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Yüz (variant)", default: "analog", options: [{ value: "analog", label: "analog" }, { value: "digital", label: "dijital" }, { value: "flip", label: "çevrilen kart" }], toCode: { analog: null } },
    { key: "layout", label: "Yerleşim (layout)", default: "grid", options: [{ value: "grid", label: "ızgara" }, { value: "list", label: "liste" }], toCode: { grid: null } },
    { key: "hour12", label: "Saat biçimi (hour12)", default: "auto", options: [{ value: "auto", label: "dilin" }, { value: "24", label: "24 saat" }, { value: "12", label: "ÖÖ / ÖS" }],
      toProp: (v) => (v === "auto" ? undefined : v === "12"), toCode: { auto: null, "24": "{false}", "12": "" } },
    { key: "seconds", label: "Saniyeler (seconds)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "editable", label: "Şehir ekle / kaldır (editable)", default: false, toCode: { true: "", false: null } },
  ],
  code: { props: { zones: "{[\"Europe/Istanbul\", \"America/New_York\", \"Asia/Tokyo\"]}" } },
});

import { definePlayground } from "../../spec.ts";

interface Values { variant: string; battery: string; network: string; show: string }

export default definePlayground<Values>({
  options: [
    { key: "variant", label: "Görünüm (variant)", default: "pill", options: [{ value: "pill", label: "şerit" }, { value: "detail", label: "ayrıntı" }], toCode: { pill: null } },
    { key: "battery", label: "Pil (battery)", default: "charging", options: [{ value: "device", label: "bu cihaz" }, { value: "low", label: "%12" }, { value: "charging", label: "şarjda" }, { value: "full", label: "dolu" }, { value: "unknown", label: "bilinmiyor" }],
      toProp: (v) => (v === "device" ? undefined : v === "unknown" ? null : { level: v === "low" ? 0.12 : v === "full" ? 0.97 : 0.64, charging: v === "charging" }),
      toCode: (v) => (v === "device" ? null : v === "unknown" ? "{null}" : `{{ level: ${v === "low" ? 0.12 : v === "full" ? 0.97 : 0.64}, charging: ${v === "charging"} }}`) },
    { key: "network", label: "Bağlantı (network)", default: "4g", options: [{ value: "device", label: "bu cihaz" }, { value: "wifi", label: "Wi-Fi" }, { value: "4g", label: "4G" }, { value: "3g", label: "3G" }, { value: "offline", label: "çevrimdışı" }],
      toProp: (v) => (v === "device" ? undefined : v === "wifi" ? { type: "wifi" } : v === "offline" ? {} : { type: "cellular", effectiveType: v }),
      toCode: (v) => (v === "device" ? null : v === "wifi" ? "{{ type: \"wifi\" }}" : v === "offline" ? null : `{{ type: "cellular", effectiveType: "${v}" }}`) },
    { key: "show", label: "Parçalar (show)", default: "both", options: [{ value: "both", label: "ikisi" }, { value: "network", label: "bağlantı" }, { value: "battery", label: "pil" }],
      toProp: (v) => (v === "both" ? undefined : [v]), toCode: (v) => (v === "both" ? null : `{["${v}"]}`) },
  ],
});

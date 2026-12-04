import { definePlayground } from "../../spec.ts";

interface Values { label: string; markers: boolean; cluster: boolean; heat: boolean; routes: boolean; shapes: boolean; draw: string; controls: string; interactive: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "label", label: "Ad (label)", default: "HADİ etkinlik haritası", kind: "text" },
    { key: "markers", label: "İşaretçiler (markers)", default: true, toProp: (v) => (v ? undefined : []), toCode: { true: null, false: "{[]}" } },
    { key: "cluster", label: "Kümeleme (cluster)", default: true, visibleWhen: (v) => v.markers, toCode: { true: "", false: null } },
    { key: "heat", label: "Isı katmanı (heat)", default: false, toCode: { true: "", false: null } },
    { key: "routes", label: "Rota (routes)", default: true, toProp: (v) => (v ? undefined : []), toCode: { true: "{[{ id: \"kordon\", path: kordon, color: \"brand-blue\", moving: true }]}", false: null } },
    { key: "shapes", label: "Alanlar (shapes)", default: true, toProp: (v) => (v ? undefined : []), toCode: { true: "{[{ type: \"circle\", center: [27.1384, 38.4189], radius: 450 }]}", false: null } },
    { key: "draw", label: "Çizim aracı (draw)", default: "none",
      options: [{ value: "none", label: "yok" }, { value: "marker", label: "işaret" }, { value: "line", label: "çizgi" }, { value: "polygon", label: "çokgen" }, { value: "circle", label: "daire" }],
      toProp: (v) => (v === "none" ? undefined : v), toCode: (v) => (v === "none" ? null : JSON.stringify(v)) },
    { key: "controls", label: "Düğmeler (controls)", default: "all",
      options: [{ value: "zoom", label: "yakınlık" }, { value: "all", label: "hepsi" }, { value: "none", label: "yok" }],
      toProp: (v) => (v === "all" ? ["zoom", "locate", "home"] : v === "none" ? false : undefined), toCode: { zoom: null, all: "{[\"zoom\", \"locate\", \"home\"]}", none: "{false}" } },
    { key: "interactive", label: "Etkileşim (interactive)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Animasyon (motion)", default: "on",
      options: [{ value: "on", label: "açık" }, { value: "calm", label: "uçuşsuz" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "on" ? undefined : v === "calm" ? { fly: false, inertia: false } : false), toCode: { on: null, calm: "{{ fly: false, inertia: false }}", off: "{false}" } },
  ],
});

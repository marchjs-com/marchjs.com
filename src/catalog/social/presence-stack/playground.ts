import { definePlayground } from "../../spec.ts";

interface Values { max: number; size: string; layout: string; ring: boolean; dot: boolean; typing: boolean; follow: boolean; live: boolean; motion: boolean }

// MarchIDE: the raw PresenceStack gets a few people
const peers = [{ id: "u1", name: "Ayşe", state: "online", activity: "editing" }, { id: "u2", name: "Mert", state: "idle", typing: true }, { id: "u3", name: "Ece", state: "online" }, { id: "u4", name: "Can", state: "away" }, { id: "u5", name: "Deniz", state: "online" }];

export default definePlayground<Values>({
  stage: "center",
  code: { props: { peers: "{$peers}" } },
  options: [
    { key: "max", label: "Gösterilen (max)", default: 4, options: [2, 3, 4, 6], toCode: (x) => (x === 4 ? null : `{${x}}`), toProps: (x) => ({ max: x, peers }) },
    { key: "size", label: "Boyut (size)", default: "md", options: ["xs", "sm", "md", "lg"] },
    { key: "layout", label: "Yerleşim (layout)", default: "stack", options: [{ value: "stack", label: "üst üste" }, { value: "row", label: "yan yana, adlarıyla" }] },
    { key: "ring", label: "Durum halkası (ring)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "dot", label: "Durum noktası (dot)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "typing", label: "Yazıyor balonu (typing)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "follow", label: "Takip et (onFollow)", default: true, prop: "onFollow", toCode: { true: "{(p) => $follow = p?.id ?? null}", false: null }, toProp: (x) => (x ? () => {} : undefined) },
    { key: "live", label: "Canlı (katılan, ayrılan, yazan)", default: true, prop: false },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

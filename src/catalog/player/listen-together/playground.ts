import { definePlayground } from "../../spec.ts";

interface Values { name: string; host: boolean; hostControls: boolean; reactions: string; status: boolean; invite: boolean; max: number; sim: boolean; motion: boolean }

export default definePlayground<Values>({
  code: { props: { player: "{player}", room: "marchjs-vitrin" } },
  options: [
    { key: "name", label: "Adınız (name)", default: "Ada", kind: "text" },
    { key: "sim", label: "Simüle ikinci dinleyici (vitrin)", default: true, toCode: () => null, toProp: () => undefined },
    { key: "host", label: "Ev sahibi olarak katıl (host)", default: false, toCode: { true: "", false: null } },
    { key: "status", label: "Eşzamanlama çipi (status)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "hostControls", label: "Yalnız ev sahibi anahtarı (hostControls)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "invite", label: "Davet düğmesi (invite)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "reactions", label: "Tepkiler (reactions)", default: "quick", options: [{ value: "quick", label: "hızlı" }, { value: "party", label: "parti" }, { value: "off", label: "yok" }],
      toProp: (v) => (v === "party" ? ["🔥", "💃", "🎉", "🙌", "😂"] : v === "off" ? false : undefined), toCode: { quick: null, party: '{["🔥", "💃", "🎉", "🙌", "😂"]}', off: "{false}" } },
    { key: "max", label: "En çok avatar (max)", default: 5, min: 1, max: 8, step: 1, toCode: (v) => (v === 5 ? null : `{${v}}`) },
    { key: "motion", label: "Tepkiler uçar (motion)", default: true, visibleWhen: (v) => v.reactions !== "off", toCode: { true: null, false: "{false}" } },
  ],
});

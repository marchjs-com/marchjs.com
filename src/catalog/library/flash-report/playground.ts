import { definePlayground } from "../../spec.ts";

interface Values { kind: string; warnBeforePlay: boolean; pauseOnDanger: boolean; live: boolean; timeline: boolean; hints: boolean; card: boolean; auto: boolean; fps: number; size: number; motion: boolean }

export default definePlayground<Values>({
  stage: "center",
  options: [
    // the demo's own: which test clip is recorded (the component gets it as src)
    { key: "kind", label: "Deneme klibi", default: "strobe", prop: false,
      options: [{ value: "strobe", label: "yanıp sönen" }, { value: "red", label: "kırmızı" }, { value: "stripes", label: "çizgili" }, { value: "calm", label: "sakin" }] },
    { key: "warnBeforePlay", label: "Oynatmadan önce uyar (warnBeforePlay)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "card", label: "Uyarı kartı (card)", default: true, visibleWhen: (v) => v.warnBeforePlay, toCode: { true: null, false: "{false}" } },
    { key: "hints", label: "Öneriler (hints)", default: true, visibleWhen: (v) => v.warnBeforePlay && v.card && v.kind !== "calm", toCode: { true: null, false: "{false}" } },
    { key: "pauseOnDanger", label: "Tehlikede duraklat (pauseOnDanger)", default: false, visibleWhen: (v) => !v.warnBeforePlay && v.live },
    { key: "live", label: "Canlı gösterge (live)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "timeline", label: "Risk şeridi (timeline)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "auto", label: "Hemen denetle (auto)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "fps", label: "Saniyedeki kare (fps)", default: 30, options: [{ value: 10, label: "10" }, { value: 15, label: "15" }, { value: 30, label: "30" }], toCode: (x) => (x === 30 ? null : `{${x}}`) },
    { key: "size", label: "İnceleme genişliği (size)", default: 160, options: [{ value: 80, label: "80 px" }, { value: 160, label: "160 px" }, { value: 320, label: "320 px" }], toCode: (x) => (x === 160 ? null : `{${x}}`) },
    { key: "motion", label: "Hareket (motion)", default: true, visibleWhen: (v) => v.timeline, toCode: { true: null, false: "{false}" } },
  ],
  code: { props: { src: "{clip}" } },
});

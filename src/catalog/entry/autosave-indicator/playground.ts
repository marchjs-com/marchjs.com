import { definePlayground } from "../../spec.ts";

type V = { delay: number; fail: boolean; offline: boolean; compact: boolean; announce: boolean; motion: string }

export default definePlayground<V>({
  options: [
    { key: "delay", label: "Kayıttan önce bekleme (autosave delay, ms)", default: 800, options: [300, 800, 2000], prop: false,
      // the bare component in MarchIDE shows the saved state with a time
      toProps: () => ({ status: "saved", savedAt: Date.now() - 120000 }) },
    { key: "fail", label: "Kayıt hatası (Retry)", default: false, prop: false },
    { key: "offline", label: "Çevrimdışı (online)", default: false, prop: false },
    { key: "compact", label: "Yalnız ikon (compact)", default: false, toCode: { true: "", false: null } },
    { key: "announce", label: "Sonucu duyur (announce)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "motion", label: "Durum geçişi (motion)", default: "fade", options: [{ value: "fade", label: "çapraz geçiş" }, { value: "none", label: "hareketsiz" }], toCode: { fade: null, none: "{false}" },
      toProp: (v) => (v === "none" ? false : "fade") },
  ],
  code: { props: { autosave: "{saving}" } },
});

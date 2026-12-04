import { definePlayground } from "../../spec.ts";
import type { UpNextValues } from "./demo.tsx";

const ITEM = { title: "Mektup", subtitle: "S1 · B2", image: "/media/dusk.jpg", description: "Kumsala vuran bir şişede, yirmi yıl önce yazılmış bir mektup.", duration: 2490 };
const off = (key: keyof UpNextValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of UpNext; the raw component in MarchIDE gets the demo item, open
export default definePlayground<UpNextValues>({
  options: [
    { key: "seconds", label: "Geri sayım (seconds)", default: 10, min: 3, max: 30, step: 1, unit: "sn", toCode: (v) => (v === 10 ? null : `{${v}}`), toProps: (v) => ({ item: ITEM, open: true, seconds: v }) },
    off("autoplay", "Sıfırda oynat (autoplay)"),
    off("image", "Küçük görsel (image)"),
    off("description", "Özet (description)"),
    off("ring", "Geri sayım çubuğu (ring)"),
    off("cancelButton", "Vazgeç düğmesi (cancelButton)"),
    { key: "motion", label: "Giriş (motion)", default: "rise", kind: "segmented", options: [{ value: "rise", label: "yüksel" }, { value: "slide", label: "kay" }, { value: "fade", label: "belir" }, { value: "none", label: "yok" }],
      toCode: { rise: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

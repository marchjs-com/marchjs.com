import { definePlayground } from "../../spec.ts";
import { PROFILES, type ProfilePickerValues } from "./demo.tsx";

const off = (key: keyof ProfilePickerValues & string, label: string) => ({ key, label, default: true, toCode: { true: null, false: "{false}" } });

// every option writes a prop of ProfilePicker; the raw component in MarchIDE gets the demo profiles (PIN 1234)
export default definePlayground<ProfilePickerValues>({
  options: [
    { key: "size", label: "Boyut (size)", default: "lg", kind: "segmented", options: [{ value: "md", label: "orta" }, { value: "lg", label: "büyük" }, { value: "xl", label: "çok büyük" }],
      toCode: { lg: null }, toProps: (v) => ({ profiles: PROFILES, size: v, verifyPin: (_p: unknown, code: string) => code === "1234" }) },
    off("manageButton", "Profilleri yönet (manageButton)"),
    { key: "add", label: "Profil ekle (onAdd)", default: true, prop: "onAdd", toCode: { true: "{add}", false: null }, toProp: (v) => (v ? () => {} : undefined) },
    off("kidsTag", "Çocuk etiketi (kidsTag)"),
    off("kidsRing", "Çocuk halkası (kidsRing)"),
    off("lockMark", "Kilit işareti (lockMark)"),
    off("heading", "Başlık (heading)"),
    { key: "motion", label: "Giriş (motion)", default: "pop", kind: "segmented", options: [{ value: "pop", label: "zıpla" }, { value: "fade", label: "belir" }, { value: "none", label: "yok" }],
      toCode: { pop: null, none: "{false}" }, toProp: (v) => (v === "none" ? false : v) },
  ],
});

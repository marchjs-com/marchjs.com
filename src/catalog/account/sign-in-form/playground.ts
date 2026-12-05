import { definePlayground } from "../../spec.ts";

interface Values { providers: boolean; magic: boolean; extras: boolean; caps: boolean; plain: boolean; logo: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // onSubmit is required: the IDE's bare component gets a pretend hook that waits a moment
    { key: "providers", label: "Sağlayıcı düğmeleri (providers)", default: true, toCode: { true: "{providers}", false: null },
      toProps: (v) => ({ providers: v ? [{ id: "github", label: "GitHub" }, { id: "google", label: "Google" }] : [], onSubmit: () => new Promise((r) => setTimeout(r, 600)) }) },
    { key: "magic", label: "E-posta bağlantısı (onMagicLink)", default: true, prop: "onMagicLink", toCode: { true: "{sendLink}", false: null } },
    { key: "extras", label: "Beni hatırla + parolamı unuttum (parts)", default: true, prop: false },
    { key: "caps", label: "Caps Lock uyarısı (parts)", default: true, prop: false },
    { key: "plain", label: "Çerçevesiz (plain)", default: false },
    { key: "logo", label: "Logo (logo)", default: true, toCode: { true: "{<Logo />}", false: null } },
    { key: "motion", label: "Hareket (motion)", default: "subtle", options: [{ value: "subtle", label: "hafif" }, { value: "none", label: "hareketsiz" }], toCode: { subtle: null } },
  ],
  code: { props: { onSubmit: "{(v) => auth.signIn(v)}" } },
});

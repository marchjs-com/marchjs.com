import { definePlayground } from "../../spec.ts";

interface Values { reason: string; look: string; account: boolean; keepsWork: boolean; fails: boolean; other: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "reason", label: "Neden (reason)", default: "expired", options: [{ value: "expired", label: "süre doldu" }, { value: "elsewhere", label: "başka yerde giriş" }, { value: "revoked", label: "erişim kaldırıldı" }], toCode: { expired: null } },
    { key: "look", label: "Görünüm (look)", default: "inline", options: [{ value: "page", label: "tam sayfa" }, { value: "overlay", label: "üst katman" }, { value: "inline", label: "kart" }], toCode: { page: null } },
    { key: "account", label: "Hesap satırı (account)", default: true, toProp: (v) => (v ? "ayse@ornek.com" : undefined), toCode: { true: "\"ayse@ornek.com\"", false: null } },
    { key: "keepsWork", label: "Kaydedilmemiş iş korunur notu (keepsWork)", default: true, toCode: { true: "", false: null } },
    { key: "fails", label: "Giriş başarısız (onSignIn reddeder)", default: false, prop: false },
    { key: "other", label: "İkinci adım: başka hesap (children)", default: false, prop: false },
    { key: "motion", label: "Hareket (motion)", default: "subtle", options: [{ value: "subtle", label: "hafif" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v), toCode: { subtle: null, off: "{false}" } },
  ],
  code: { props: { onSignIn: "{() => auth.signIn()}" } },
});

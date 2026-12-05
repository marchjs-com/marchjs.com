import { definePlayground } from "../../spec.ts";

interface Values { apps: boolean; check: boolean; cooldown: number; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "apps", label: "E-posta uygulaması düğmeleri (apps)", default: true, toCode: { true: "{apps}", false: null },
      toProps: (v) => ({ apps: v ? [{ id: "web", label: "Web postası", href: "https://mail.example.com" }] : [], email: "ada@ornek.com", onResend: () => new Promise((r) => setTimeout(r, 600)) }) },
    { key: "check", label: "Açıldı mı diye sor (check)", default: true, toCode: { true: "{() => auth.linkOpened()}", false: null }, toProp: () => undefined },
    { key: "cooldown", label: "Yeniden gönderme beklemesi, sn (cooldown)", default: 30, min: 5, max: 120, step: 5, unit: "sn", toCode: { 30: null } },
    { key: "motion", label: "Zarfın süzülmesi (motion)", default: "subtle", options: [{ value: "subtle", label: "süzülür" }, { value: "none", label: "hareketsiz" }], toCode: { subtle: null } },
  ],
  code: { props: { email: "{email}", onResend: "{() => auth.sendLink(email)}", passwordHref: '"/giris"' } },
});

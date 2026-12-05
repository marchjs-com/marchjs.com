import { definePlayground } from "../../spec.ts";

interface Values { confirm: boolean; meter: boolean; rules: string; consent: boolean; providers: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // onSubmit is required: the IDE's bare component gets a pretend hook that waits a moment
    { key: "confirm", label: "Parola tekrarı (confirm)", default: false, toProps: (v) => ({ confirm: v, onSubmit: () => new Promise((r) => setTimeout(r, 600)) }) },
    { key: "meter", label: "Güç ölçer (parts)", default: true, prop: false },
    { key: "rules", label: "Kurallar (rules)", default: "ready", options: [{ value: "ready", label: "hazır dört kural" }, { value: "own", label: "kendi kurallarım" }, { value: "off", label: "liste yok" }], toCode: { ready: null, own: "{rules}", off: null } },
    { key: "consent", label: "Koşul onayı (termsHref)", default: true, prop: "termsHref", toCode: { true: '"/kosullar"', false: null } },
    { key: "providers", label: "Sağlayıcı düğmeleri (providers)", default: true, toCode: { true: "{providers}", false: null }, toProp: (v) => (v ? [{ id: "github", label: "GitHub" }] : []) },
    { key: "motion", label: "Hareket (motion)", default: "subtle", options: [{ value: "subtle", label: "hafif" }, { value: "none", label: "hareketsiz" }], toCode: { subtle: null } },
  ],
  code: { props: { onSubmit: "{(v) => auth.signUp(v)}" } },
});

import { definePlayground } from "../../spec.ts";

interface Values { length: number; autoSubmit: boolean; cooldown: number; change: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // onVerify is required: the IDE's bare component gets a pretend hook that accepts any code
    { key: "length", label: "Hane sayısı (length)", default: 6, options: [4, 6], toCode: { 6: null },
      toProps: (v) => ({ length: v, onVerify: () => new Promise((r) => setTimeout(r, 600)), email: "ada@ornek.com" }) },
    { key: "autoSubmit", label: "Dolunca gönder (autoSubmit)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "cooldown", label: "Yeniden gönderme beklemesi, sn (cooldown)", default: 30, min: 5, max: 120, step: 5, unit: "sn", toCode: { 30: null } },
    { key: "change", label: "E-postayı değiştir (onChangeEmail)", default: true, prop: "onChangeEmail", toCode: { true: "{changeEmail}", false: null } },
    { key: "motion", label: "Hareket: sallanma, başarı (motion)", default: "subtle", options: [{ value: "subtle", label: "hafif" }, { value: "none", label: "hareketsiz" }], toCode: { subtle: null } },
  ],
  code: { props: { email: "{user.email}", onVerify: "{(code) => auth.verify(code)}", onResend: "{() => auth.resendCode()}" } },
});

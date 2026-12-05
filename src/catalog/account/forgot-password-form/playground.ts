import { definePlayground } from "../../spec.ts";

interface Values { cooldown: number; mark: boolean; back: boolean; plain: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // onSubmit is required: the IDE's bare component gets a pretend hook that waits a moment
    { key: "cooldown", label: "Yeniden gönderme beklemesi, sn (cooldown)", default: 30, min: 5, max: 120, step: 5, unit: "sn", toCode: { 30: null },
      toProps: (v) => ({ cooldown: v, onSubmit: () => new Promise((r) => setTimeout(r, 600)) }) },
    { key: "mark", label: "Zarf işareti (markIcon)", default: true, prop: "markIcon", toCode: { true: null, false: "{false}" } },
    { key: "back", label: "Girişe dön bağlantısı (onBack)", default: true, prop: "backHref", toCode: { true: '"/giris"', false: null } },
    { key: "plain", label: "Çerçevesiz (plain)", default: false },
    { key: "motion", label: "Hareket (motion)", default: "subtle", options: [{ value: "subtle", label: "hafif" }, { value: "none", label: "hareketsiz" }], toCode: { subtle: null } },
  ],
  code: { props: { onSubmit: "{({ email }) => auth.sendReset(email)}" } },
});

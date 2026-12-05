import { definePlayground } from "../../spec.ts";

interface Values { firstDay: string; weekNumbers: boolean; inline: boolean; limits: boolean; locked: boolean; locale: string }

export default definePlayground<Values>({
  options: [
    { key: "firstDay", label: "Haftanın ilk günü (firstDay)", default: "auto", options: [{ value: "auto", label: "dile göre" }, { value: "1", label: "Pazartesi (ISO)" }, { value: "0", label: "Pazar" }],
      toProp: (v) => (v === "auto" ? undefined : Number(v)), toCode: { auto: null, "1": "{1}", "0": "{0}" } },
    { key: "weekNumbers", label: "Hafta numaraları (weekNumbers)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "inline", label: "Satır içi takvim (inline)", default: false, toCode: { true: "", false: null } },
    { key: "limits", label: "Aralık: 10.–40. hafta (min / max)", default: false, prop: "min", toProps: (v) => (v ? { min: "2026-W10", max: "2026-W40" } : {}),
      toCode: { true: { min: '"2026-W10"', max: '"2026-W40"' }, false: null } },
    { key: "locked", label: "Kilitli hafta: 26. (isDisabled)", default: true, prop: "isDisabled", toProp: (v) => (v ? (w: string) => w === "2026-W26" : undefined),
      toCode: { true: '{(w) => w === "2026-W26"}', false: null } },
    { key: "locale", label: "Dil (locale)", default: "tr", options: [{ value: "tr", label: "Türkçe" }, { value: "en", label: "English" }, { value: "de", label: "Deutsch" }], toCode: { tr: null } },
  ],
  code: { props: { "bind:value": "{$week}" } },
});

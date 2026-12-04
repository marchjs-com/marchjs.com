import { definePlayground } from "../../spec.ts";

interface Values { projects: string; week: boolean; manual: boolean; manualMinutes: number; undo: boolean; firstDay: string; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "projects", label: "Projeler (projects)", default: "hadi", options: [{ value: "hadi", label: "üç HADİ projesi" }, { value: "many", label: "on iki proje (arama)" }, { value: "none", label: "yok" }],
      toCode: { hadi: "{projeler}", many: "{tümProjeler}", none: null } },
    { key: "week", label: "Hafta çubukları (week)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "firstDay", label: "Haftanın ilk günü (firstDay)", default: "locale", options: [{ value: "locale", label: "dile göre" }, { value: "1", label: "Pazartesi" }, { value: "0", label: "Pazar" }],
      visibleWhen: (v) => v.week, toProp: (v) => (v === "locale" ? undefined : Number(v)), toCode: { locale: null, "1": "{1}", "0": "{0}" } },
    { key: "manual", label: "Elle kayıt düğmesi (manual)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "manualMinutes", label: "Elle kayıt süresi (manualMinutes)", default: 30, options: [15, 30, 60], visibleWhen: (v) => v.manual, toCode: (v) => (v === 30 ? null : `{${v}}`) },
    { key: "undo", label: "Silince geri al (undo)", default: true, toCode: (v) => (v ? null : "{false}") },
    { key: "motion", label: "Animasyon (motion)", default: "on", options: [{ value: "on", label: "açık" }, { value: "bars", label: "yalnız çubuklar" }, { value: "off", label: "kapalı" }],
      toProp: (v) => (v === "off" ? false : v === "bars" ? { enter: false } : undefined), toCode: { on: null, bars: "{{ enter: false }}", off: "{false}" } },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { mode: string; minAge: number; remember: boolean; retry: boolean; keepBirthDate: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    { key: "mode", label: "Soru biçimi (mode)", default: "fields", options: [{ value: "fields", label: "gün · ay · yıl" }, { value: "picker", label: "takvim" }, { value: "confirm", label: "evet / hayır" }], toCode: { fields: null } },
    { key: "minAge", label: "En küçük yaş (minAge)", default: 18, min: 13, max: 21, step: 1, unit: "yaş", toCode: (v) => `{${v}}` },
    { key: "remember", label: "Geçişi hatırla (remember)", default: false, toCode: { true: "", false: null } },
    { key: "retry", label: "Yanlış girdim seçeneği (retry)", default: true, toCode: { true: "", false: null } },
    { key: "keepBirthDate", label: "Tarihi uygulamaya ver (keepBirthDate)", default: false, toCode: { true: "", false: null } },
    { key: "motion", label: "Geliş (motion)", default: "rise", options: [{ value: "rise", label: "yükselerek" }, { value: "fade", label: "solarak" }, { value: "none", label: "hareketsiz" }], toCode: { rise: null } },
  ],
  code: { props: { onExit: "{() => history.back()}" }, children: "<WineShop />" },
});

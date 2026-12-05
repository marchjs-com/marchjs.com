import { definePlayground } from "../../spec.ts";
import { schema } from "march/schema";

interface Values { sample: string; header: string; excel: boolean; paste: boolean; skipInvalid: boolean; decimal: string; motion: string; labels: boolean }

// The contacts schema of the card (and of MarchIDE's raw <ImportWizard />: schema and onImport are required).
export const Contact = schema({
  name: { type: "text", label: "Ad soyad", required: true, max: 60 },
  email: { type: "email", label: "E-posta", required: true },
  phone: { type: "phone", label: "Telefon" },
  city: { type: "pick", label: "Şehir", options: ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya"] },
  born: { type: "date", label: "Doğum tarihi" },
  credit: { type: "money", label: "Bakiye", currency: "TRY", min: 0 },
  newsletter: { type: "bool", label: "Bülten" },
});

// Sample files as a spreadsheet would save them: one has an unknown column, a bad e-mail, a misspelt header and
// Turkish numbers, so the matching, the errors and fixing in place all show at once.
export const SAMPLES: Record<string, string> = {
  semicolon: [
    "Ad Soyad;E-Posta;Tel;Sehir;Dogum Tarihi;Bakiye;Bülten;Not",
    "Ayşe Yılmaz;ayse@ornek.com;0532 111 22 33;İstanbul;03.04.1990;1.250,50;evet;VIP",
    "Mert Kaya;mert[at]ornek.com;0533 444 55 66;ankara;1988-11-02;300;hayır;",
    "Elif Demir;elif@ornek.com;;İzmir;15/07/1995;0;evet;yeni",
    "Can Öztürk;can@ornek.com;0544 777 88 99;Bursa;31.02.1992;on beş;x;",
  ].join("\n"),
  comma: [
    "name,email,city,credit",
    "Deniz Ak,deniz@example.com,Antalya,42.5",
    "Selin Er,selin@example.com,Izmir,1200",
    ",nobody@example.com,Ankara,7",
  ].join("\n"),
  noheader: [
    "Zeynep Kurt\tzeynep@ornek.com\tAnkara",
    "Ali Veli\tali@ornek.com\tİstanbul",
  ].join("\n"),
};

export default definePlayground<Values>({
  options: [
    { key: "sample", label: "Örnek veri (data)", default: "semicolon", options: [{ value: "semicolon", label: "Excel CSV (;)" }, { value: "comma", label: "CSV (,)" }, { value: "noheader", label: "başlıksız sekme" }, { value: "none", label: "boş" }],
      toCode: (v) => (v === "none" ? null : "{sample}"), toProps: (v) => ({ schema: Contact, onImport: () => {}, data: v === "none" ? undefined : SAMPLES[String(v)] }) },
    { key: "header", label: "Başlık satırı (header)", default: "auto", options: [{ value: "auto", label: "otomatik" }, { value: "yes", label: "var" }, { value: "no", label: "yok" }],
      toProp: (v) => (v === "yes" ? true : v === "no" ? false : "auto"), toCode: { auto: null, yes: "", no: "{false}" } },
    { key: "excel", label: "Excel .xlsx okur (excel)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "paste", label: "Yapıştırma kutusu (paste)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "skipInvalid", label: "Hatalı satırları atla (skipInvalid)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "decimal", label: "Ondalık işareti (decimal)", default: ",", options: [{ value: ",", label: "virgül (1.250,50)" }, { value: ".", label: "nokta (1,250.50)" }], toCode: { ",": '","', ".": '"."' } },
    { key: "motion", label: "Adım geçişi (motion)", default: "slide", options: [{ value: "slide", label: "kayma" }, { value: "fade", label: "solma" }, { value: "none", label: "yok" }], toCode: { slide: null } },
    // the card's own: Turkish shop texts instead of the built-in ones
    { key: "labels", label: "Kendi metinlerim", default: false, prop: false },
  ],
  code: { props: { schema: "{Contact}", onImport: "{(rows, { onProgress }) => api.contacts.createMany(rows, onProgress)}" } },
});

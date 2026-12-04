import { definePlayground } from "../../spec.ts";

interface Values { body: string; verified: boolean; role: boolean; edited: boolean; state: string; size: string; avatar: boolean; reply: boolean; menu: boolean; motion: boolean }

export default definePlayground<Values>({
  code: { props: { author: '{{ name: "Ayşe Kaya" }}', reactions: "{$reactions}", onReact: "{toggle}" } },
  options: [
    { key: "body", label: "Metin (body)", default: "Harika fikir @Mert, hafta sonu deneyelim! @Ece sen de gel 🚴", kind: "text" },
    // author is required: the bare Comment in MarchIDE gets one from these two options
    { key: "verified", label: "Onaylı (author.verified)", default: true, prop: false, toProps: (x, v) => ({ author: { name: "Ayşe Kaya", verified: !!x, role: v.role ? "Yazar" : undefined } }) },
    { key: "role", label: "Rol rozeti (author.role)", default: true, prop: false, toProps: (x, v) => ({ author: { name: "Ayşe Kaya", verified: !!v.verified, role: x ? "Yazar" : undefined } }) },
    { key: "edited", label: "Düzenlendi (edited)", default: false },
    { key: "state", label: "Gönderim (pending / failed)", default: "sent", options: [{ value: "sent", label: "gönderildi" }, { value: "pending", label: "gönderiliyor" }, { value: "failed", label: "gönderilemedi" }],
      prop: false, toProps: (x) => ({ pending: x === "pending", failed: x === "failed" }) },
    { key: "size", label: "Boyut (size)", default: "md", options: [{ value: "md", label: "normal" }, { value: "compact", label: "sıkı (yanıt)" }] },
    { key: "avatar", label: "Avatar (avatar)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "reply", label: "Yanıtla düğmesi (onReply)", default: true, prop: "onReply", toCode: { true: "{reply}", false: null }, toProp: (x) => (x ? () => {} : undefined) },
    { key: "menu", label: "⋯ menüsü (menu)", default: true, prop: "menu", toCode: { true: '{[{ label: "Bildir", onSelect: report }]}', false: null }, toProp: (x) => (x ? [{ label: "Bildir" }] : undefined) },
    { key: "motion", label: "Animasyon (motion)", default: true, toCode: { true: null, false: "{false}" } },
  ],
});

import { definePlayground } from "../../spec.ts";

interface Values { seats: number; message: boolean; pending: boolean; link: boolean; motion: string }

export default definePlayground<Values>({
  options: [
    // onSend is required: the IDE's bare component gets a hook that answers "sent" for every address
    { key: "seats", label: "Boş koltuk (seatsLeft; -1: sınırsız)", default: 3, min: -1, max: 10, step: 1,
      toProps: (v) => ({ seatsLeft: Number(v) < 0 ? undefined : v, seatsTotal: Number(v) < 0 ? undefined : 10, onSend: () => new Promise((r) => setTimeout(r, 600)) }),
      toCode: (v) => (Number(v) < 0 ? null : { seatsLeft: `{${v}}`, seatsTotal: "{10}" }) },
    { key: "message", label: "Kişisel mesaj (message)", default: true, toCode: { true: null, false: "{false}" } },
    { key: "pending", label: "Bekleyen davetler (pending)", default: true, toCode: { true: "{invites}", false: null },
      toProp: (v) => (v ? [{ id: "p1", email: "deniz@ornek.com", role: "admin", sentAt: Date.now() - 2 * 86400000 }] : undefined) },
    { key: "link", label: "Davet bağlantısı (inviteLink)", default: true, toCode: { true: "{{ url, expiresAt }}", false: null },
      toProp: (v) => (v ? { url: "https://ornek.com/katil/abc", expiresAt: Date.now() + 6 * 86400000 } : undefined) },
    { key: "motion", label: "Sonuçların gelişi (motion)", default: "rise", options: [{ value: "rise", label: "yüksel" }, { value: "fade", label: "sol" }, { value: "pop", label: "zıpla" }, { value: "none", label: "hareketsiz" }], toCode: { rise: null } },
  ],
  code: { props: { onSend: "{(r) => api.invite(r)}" } },
});

// Showcase stage for InviteMembers: a team settings card. Paste a few addresses (one with a typo is marked red and
// holds Send back), pick a role, Send: the hook answers after a moment with a result per address (one is already a
// member, an address on "hata.com" fails). The options change the seats (over the limit disables Send and says why),
// the message field, the pending list, the invite link and how the results come in.
import { InviteMembers } from "march/components/account/invite-members"

export const code = `<InviteMembers onSend={(r) => api.invite(r)} seatsLeft={3} seatsTotal={10}
  pending={invites} onResend={resend} onRevoke={revoke} inviteLink={{ url, expiresAt }} />`

type V = { seats: number; message: boolean; pending: boolean; link: boolean; motion: string }
type Pending = { id: string; email: string; role: string; sentAt: number }

const NOW = Date.now()
const DAY = 86400000
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

export default function InviteMembersDemo(props: { values: V }) {
  let $pending: Pending[] = [
    { id: "p1", email: "deniz@lale.studio", role: "admin", sentAt: NOW - 2 * DAY },
    { id: "p2", email: "can@lale.studio", role: "member", sentAt: NOW - 3 * 3600000 },
  ]
  let $last = ""
  return <div sx={{ flex: "col", gap: 2 }} style={{ maxWidth: "36rem" }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Birkaç adres yapıştırın: ayse@lale.studio, bora@hata.com, mert@ornek"}</span>
    {() => {
      const v = props.values
      return <div sx={{ p: 3 }} style={{ borderRadius: "12px", background: "var(--m-surface-2)" }}>
        <InviteMembers seatsLeft={v.seats < 0 ? undefined : v.seats} seatsTotal={v.seats < 0 ? undefined : 10} message={v.message} motion={v.motion as "rise"}
          roles={[
            { value: "admin", label: "Yönetici", hint: "Üyeleri, faturayı ve bütün ayarları yönetir." },
            { value: "member", label: "Üye", hint: "Projeleri oluşturur ve düzenler." },
            { value: "guest", label: "Konuk", hint: "Yalnız paylaşılan panoları görür." },
          ]}
          onSend={async (r: { emails: string[]; role: string }) => {
            await wait(900)
            $last = `${r.emails.length} adres, rol: ${r.role}`
            $pending = [...$pending, ...r.emails.filter((e) => !e.endsWith("hata.com") && e !== "elif@lale.studio").map((email, i) => ({ id: `n${Date.now()}${i}`, email, role: r.role, sentAt: Date.now() }))]
            return r.emails.map((email) => email.endsWith("hata.com") ? { email, status: "failed" as const, error: "Alan adı bulunamadı" }
              : email === "elif@lale.studio" ? { email, status: "member" as const } : { email, status: "sent" as const })
          }}
          pending={v.pending ? () => $pending : undefined}
          onResend={async (i: Pending) => { await wait(600); $last = `Yeniden gönderildi: ${i.email}` }}
          onRevoke={async (i: Pending) => { await wait(600); $pending = $pending.filter((x) => x.id !== i.id); $last = `Geri alındı: ${i.email}` }}
          inviteLink={v.link ? { url: "https://lale.studio/katil/9f3k2", expiresAt: NOW + 6 * DAY } : undefined}
          onResetLink={v.link ? async () => { await wait(600); $last = "Yeni bağlantı oluşturuldu" } : undefined} />
      </div>
    }}
  </div>
}

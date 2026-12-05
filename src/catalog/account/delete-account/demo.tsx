// Showcase stage for DeleteAccount: the danger zone of an account page with a pretend server. Type the word (or the
// e-mail) to unlock the button, confirm in the dialog, and the account enters its grace period; "Hesabı silmeyi iptal
// et" brings it back. The options change what must be typed, the reasons, the feedback field, the confirm dialog, the
// grace period, the export link and the motion; the strip says what the last hook received.
import { DeleteAccount } from "march/components/account/delete-account"
import { later } from "../../demo-util.ts"

export const code = `<DeleteAccount confirmWith={user.email} scheduled={() => $deleteAt}
  onDelete={(r) => api.scheduleDeletion(r)} onCancelDeletion={() => api.cancelDeletion()} onExport={openExport} />`

type V = { confirmWith: string; reasons: boolean; feedback: boolean; confirmDialog: boolean; graceDays: number; exportFirst: boolean; motion: string }

const REASONS = ["Artık kullanmıyorum", "Gizlilik kaygıları", "Çok fazla bildirim", "Başka bir uygulamaya geçtim", "Fiyat"]

export default function DeleteAccountDemo(props: { values: V }) {
  let $last = ""
  return <div class="sc-col" sx={{ gap: 2 }}>
    <span class="sc-strip-label" aria-live="polite">{() => $last || "Onay kutusuna istenen sözcüğü yaz, sonra Hesabımı sil'e bas"}</span>
    {() => {
      const v = props.values
      return <div style={{ maxWidth: "40rem" }}>
        <DeleteAccount confirmWith={v.confirmWith === "email" ? "deniz@ornek.com" : undefined}
          reasons={v.reasons ? REASONS : false} feedback={v.feedback} confirmDialog={v.confirmDialog} graceDays={v.graceDays}
          deletes={["Profilin, fotoğrafın ve kullanıcı adın", "Paylaştığın 214 gönderi ve 1.380 yorum", "Mesajların ve takip listen", "Kayıtlı kartların ve Premium aboneliğin"]}
          keeps={<span>Faturaların vergi mevzuatı gereği <strong>10 yıl</strong> hesabından ayrı saklanır, sonra silinir.</span>}
          onDelete={(r) => new Promise<void>((done) => later(() => { $last = `Silme zamanlandı · neden: ${r.reason ?? "—"} · not: ${r.feedback || "—"}`; done() }, 700))}
          onCancelDeletion={() => new Promise<void>((done) => later(() => { $last = "Silme iptal edildi, hesap duruyor"; done() }, 500))}
          onExport={v.exportFirst ? () => { $last = "Veri indirme sayfası açılacaktı" } : undefined}
          motion={v.motion as "rise"} />
      </div>
    }}
  </div>
}

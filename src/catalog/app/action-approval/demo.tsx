// Showcase stage for ActionApproval: the assistant of an online shop wants to send a discount e-mail to 3 customers.
// Approve, deny or allow it for the session: the card folds into a receipt (with Undo). "Yeni istek" brings a fresh
// request. The request is the shape an agent hands over ({ id, tool, title, input, danger, reason }); nothing is sent
// anywhere. Every option is read.
import { ActionApproval, type ApprovalDecision } from "march/components/app/action-approval";
import { Button } from "march/components/actions/button";

export const code = `<ActionApproval request={req} onDecide={(d) => resolve(d)} />
<ActionApproval title="Fatura 3 müşteriye gönderilsin" tool="mail.send" risk="high" timeout={30}
  changes={{ before: draft, after: final }} editable={["konu"]} note onUndo={(d) => restore(d)} />
// an agent's approve(req) hook: const { view, decision } = approvalCard(req); show(view); return decision`

type V = { risk: string; changes: string; editable: boolean; note: boolean; allowAlways: boolean; timeout: number; warning: boolean; previewOpen: boolean; motion: string };

const BEFORE = "Konu: Kış indirimi\nMerhaba {ad},\nSepetindeki ürünlerde %10 indirim seni bekliyor."
const AFTER = "Konu: Kış indirimi son gün!\nMerhaba {ad},\nSepetindeki ürünlerde %15 indirim bugün bitiyor.\nKod: KIS15"

export default function ActionApprovalDemo(props: { values: V }) {
  let $round = 1
  let $said = ""
  const request = () => ({
    id: `r${$round}`, tool: "mail.send", title: "3 müşteriye indirim e-postası gönder",
    reason: "Sepetini 2 günden uzun süredir bırakan müşteriler", input: { alicilar: 3, konu: "Kış indirimi son gün!", indirim: 15, test_gonderimi: false },
  })
  const say = (d: ApprovalDecision) => { $said = d.ok ? (d.always ? "Bu oturumda hep izinli" : `Onaylandı${d.note ? `: “${d.note}”` : ""}`) : d.by === "timeout" ? "Süre doldu, reddedildi" : "Reddedildi" }
  return <div class="sc-stage">
    <div class="sc-row sc-row-center">
      <Button size="sm" variant="ghost" on:click={() => { $round = $round + 1; $said = "" }}>Yeni istek</Button>
    </div>
    {() => {
      const v = props.values
      void $round
      return <ActionApproval request={request()} risk={v.risk as "medium"}
        changes={v.changes === "diff" ? { before: BEFORE, after: AFTER } : v.changes === "list" ? ["3 müşteriye e-posta gider", "İndirim kodu KIS15 oluşturulur", "Kampanya raporuna eklenir"] : v.changes === "json" ? undefined : false}
        editable={v.editable ? ["konu", "indirim", "test_gonderimi"] : undefined} note={v.note} allowAlways={v.allowAlways}
        timeout={v.timeout || undefined} previewOpen={v.previewOpen}
        warning={v.warning ? "Gönderilen e-posta geri alınamaz." : undefined}
        onDecide={say} onUndo={() => { $said = "Geri alındı: kart yeniden açık" }}
        motion={v.motion === "off" ? false : (v.motion as "rise")} />
    }}
    <p class="sc-demo-call" aria-live="polite">{() => $said}</p>
  </div>
}

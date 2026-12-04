// Showcase stage for Inbox: a small support inbox with the Playground options. Open a thread, reply, select rows for
// the bulk bar, swipe on touch, drag a row onto a label; "Yeni mesaj" drops a new thread in at the top with a flash.
import { Inbox, type InboxThread } from "march/components/composite/inbox";
import { Button } from "march/ui";

export const code = `<Inbox threads={$threads} labels={labels} onArchive={(ids) => api.archive(ids)}
  loadThread={(th) => api.messages(th.id)} onReply={(th, text) => api.reply(th.id, text)} />`

type Values = { layout: string; labelsAs: string; selectable: boolean; star: boolean; chips: boolean; search: boolean; motion: boolean }

const ago = (m: number): Date => new Date(Date.now() - m * 60_000)
const LABELS = [{ id: "billing", name: "Fatura", color: "brand-blue" as const }, { id: "tech", name: "Teknik", color: "brand-purple" as const }, { id: "urgent", name: "Acil", color: "brand-orange" as const }]
const msg = (id: string, text: string, who: string, m: number) => ({ id, text, time: ago(m), senderName: who })
const START: InboxThread[] = [
  { id: "t1", from: "Elif Şahin", subject: "Faturam iki kez kesildi", snippet: "Kart ekstremde iki ödeme görüyorum", time: ago(3), unread: true, labels: ["billing", "urgent"], attachments: 1,
    messages: [msg("m1", "Merhaba, kart ekstremde bu ay iki ödeme görüyorum.", "Elif Şahin", 3)], suggestions: ["İade başlattık 👍", "Ekstreyi paylaşır mısınız?"] },
  { id: "t2", from: "Burak", subject: "Uygulama açılmıyor", snippet: "Güncellemeden sonra beyaz ekran", time: ago(25), unread: true, labels: ["tech"], typing: ["Burak"],
    messages: [msg("m2", "Güncellemeden sonra uygulama beyaz ekranda kalıyor.", "Burak", 25)] },
  { id: "t3", from: ["Selin", "Okan"], subject: "Takım hesabı", snippet: "İki kişiyi daha ekleyebilir miyiz?", time: ago(140), labels: ["billing"], count: 3,
    messages: [msg("m3", "İki kişiyi daha ekleyebilir miyiz?", "Selin", 140)] },
  { id: "t4", from: "Deniz", subject: "Şifre sıfırlama", snippet: "Teşekkürler, çözüldü!", time: ago(60 * 26), pinned: true, starred: true,
    messages: [msg("m4", "Teşekkürler, çözüldü!", "Deniz", 60 * 26)] },
  { id: "t5", from: "Aslı", subject: "Kargo nerede?", snippet: "Siparişim 3 gündür yolda", time: ago(60 * 50), mention: true,
    messages: [msg("m5", "Siparişim 3 gündür yolda görünüyor.", "Aslı", 60 * 50)] },
]

export default function InboxDemo(props: { values: Values }) {
  let $threads = START
  const patch = (ids: string[], f: (t: InboxThread) => InboxThread | null): void => { $threads = $threads.flatMap((t) => (ids.includes(t.id) ? (f(t) ?? []) : [t])) }
  const arrive = (): void => {
    const id = "n" + Date.now()
    $threads = [{ id, from: "Yeni müşteri", subject: "Hızlı bir soru", snippet: "Hafta sonu açık mısınız?", time: new Date(), unread: true, labels: ["urgent"], messages: [msg(id + "m", "Hafta sonu açık mısınız?", "Yeni müşteri", 0)] }, ...$threads]
  }
  return <div class="sc-col" style={{ gap: "0.75rem", width: "100%" }}>
    <div class="sc-row"><Button size="sm" data-audit-try on:click={arrive}>Yeni mesaj</Button></div>
    {() => {
      const v = props.values
      return <div style={{ height: "32rem", width: "100%" }}>
        <Inbox threads={() => $threads} labels={LABELS} layout={v.layout as "auto"} labelsAs={v.labelsAs === "none" ? false : v.labelsAs as "auto"}
          selectable={v.selectable} star={v.star} chips={v.chips} search={v.search} motion={v.motion}
          onArchive={(ids) => patch(ids, () => null)} onDelete={(ids) => patch(ids, () => null)} onRead={(ids, r) => patch(ids, (t) => ({ ...t, unread: !r }))}
          onStar={(ids, on) => patch(ids, (t) => ({ ...t, starred: on }))} onPin={(ids, on) => patch(ids, (t) => ({ ...t, pinned: on }))}
          onLabel={(ids, l, on) => patch(ids, (t) => ({ ...t, labels: on ? [...(t.labels ?? []), l] : (t.labels ?? []).filter((x) => x !== l) }))}
          onReply={(th, text) => patch([th.id], (t) => ({ ...t, snippet: text, messages: [...(t.messages ?? []), { id: "r" + Date.now(), text, time: new Date(), mine: true, status: "sent" }] }))} />
      </div>
    }}
  </div>
}

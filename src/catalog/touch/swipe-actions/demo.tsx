// Showcase stage for SwipeActions: an inbox whose rows slide aside (playground.ts sets the sides, full swipe, its
// threshold, destructive styling, haptic, motion, the keyboard menu, one-open groups and disabled).
import { SwipeActions, type SwipeAction, type SwipeSide } from "march/components/touch/swipe-actions";
import { ListRow } from "march/components/data/list-row";
import { Button } from "march/components/actions/button";
import { Badge } from "march/components/data/badge";
import { setHapticDriver } from "march/behaviors/haptic";
import { onCleanup } from "march";
import { check, trash, inbox, pin, flag, mail } from "march/icons";

export const code = `<SwipeActions
  leading={[{ label: "Okundu", icon: check, onSelect: () => markRead(mail) }]}
  trailing={[{ label: "Sil", icon: trash, destructive: true, onSelect: () => remove(mail) }, { label: "Arşivle", icon: inbox, onSelect: () => archive(mail) }]}>
  <ListRow lead={mail} title={from} sub={subject} />
</SwipeActions>
<SwipeActions trailing={actions} full="trailing" fullAt={0.5} haptic="heavy" group="inbox">…</SwipeActions>
<SwipeActions trailing={actions} full={false} motion={false} menu={false}>…</SwipeActions>   // hareket ve menü kapalı`

const MAILS = [
  { from: "Elif Yılmaz", subject: "Cumartesi koşusu için rota" },
  { from: "Kitap kulübü", subject: "Bu ayın kitabı oylamada" },
  { from: "Mert Kaya", subject: "Fotoğrafları yükledim" },
  { from: "Bisiklet grubu", subject: "Pazar sabahı buluşma noktası" },
  { from: "Zeynep Ak", subject: "Kahve sohbeti: yeni tarih" },
]

type Mail = { from: string; subject: string; id: number; read: boolean; pinned: boolean }
type Values = { content: string; leading: boolean; trailing: string; full: string; fullAt: number; destructive: boolean; haptic: boolean; motion: boolean; menu: boolean; group: boolean; disabled: boolean }

export default function SwipeActionsDemo(props: { values: Values }) {
  let $last = "Bir satırı sola ya da sağa kaydırın; klavyede satıra gelip ⋯ menüsünü kullanın."
  const fresh = (): Mail[] => MAILS.map((m, i) => ({ ...m, id: i, read: false, pinned: false }))
  let $mails: Mail[] = fresh()
  let $first: SwipeSide | null = null
  let $buzz = ""
  // the card shows each haptic (a phone also vibrates): a driver that draws it, then plays it
  setHapticDriver((kind, pattern) => { $buzz = kind; setTimeout(() => { $buzz = "" }, 900); try { navigator.vibrate?.(typeof pattern === "number" ? pattern : [...pattern]) } catch { /* no vibration */ } })
  onCleanup(() => setHapticDriver(null))
  const says = () => {
    const v = props.values
    const full = v.full === "off" ? "tam kaydırma yok" : `tam kaydırma ${v.full === "both" ? "iki yanda" : v.full === "leading" ? "solda" : "sağda"} (%${Math.round(v.fullAt * 100)})`
    return `${full} · titreşim ${v.haptic ? "açık" : "kapalı"} · ${v.motion ? "yaylanarak oturur" : "anında oturur"} · ${v.group ? "aynı anda tek satır açık" : "satırlar bağımsız"}`
  }
  const update = (id: number, f: (m: Mail) => Partial<Mail>) => { $mails = $mails.map((m) => (m.id === id ? { ...m, ...f(m) } : m)) }
  return <div class="sc-flow-stack">
    <div class="sc-row">
      <Button size="sm" data-audit-try on:click={() => { $first = $first ? null : "trailing" }}>{() => ($first ? "İlk satırı kapat" : "İlk satırın eylemlerini göster")}</Button>
      <Button size="sm" variant="ghost" on:click={() => { $mails = fresh(); $last = "Gelen kutusu yenilendi." }}>Baştan</Button>
      {() => $buzz && <Badge m:color="brand-purple" aria-hidden="true">{`titreşim: ${$buzz}`}</Badge>}
    </div>
    <span class="sc-strip-label">{says}</span>
    {() => {
      const v = props.values
      // sides, full swipe, motion and the menu are read when a row is made: the rows are made again when one changes
      const trailCount = Number(v.trailing)
      return <div role="list" aria-label="Gelen kutusu">{() => $mails.map((m, i) => {
        const leading: SwipeAction[] = v.leading ? [
          { label: m.read ? "Okunmadı" : "Okundu", icon: m.read ? mail : check, color: "brand-blue", onSelect: () => { update(m.id, (x) => ({ read: !x.read })); $last = `${m.from}: ${m.read ? "okunmadı" : "okundu"} işaretlendi` } },
          { label: m.pinned ? "Bırak" : "Sabitle", icon: pin, color: "brand-orange", keepOpen: true, onSelect: () => { update(m.id, (x) => ({ pinned: !x.pinned })); $last = `${m.from}: ${m.pinned ? "sabitleme kalktı" : "sabitlendi"}` } },
        ] : []
        const trailing: SwipeAction[] = [
          { label: "Sil", icon: trash, destructive: v.destructive, color: v.destructive ? undefined : "neutral", onSelect: () => { $mails = $mails.filter((x) => x.id !== m.id); $last = `Silindi: ${m.from}` } },
          { label: "Arşivle", icon: inbox, color: "brand-green", onSelect: () => { $mails = $mails.filter((x) => x.id !== m.id); $last = `Arşivlendi: ${m.from}` } },
          { label: "İşaretle", icon: flag, color: "brand-purple", onSelect: () => { $last = `İşaretlendi: ${m.from}` } },
        ].slice(0, trailCount)
        return <div role="listitem">
          <SwipeActions leading={leading} trailing={trailing} full={v.full === "off" ? false : v.full === "both" ? true : (v.full as SwipeSide)} fullAt={v.fullAt}
            haptic={v.haptic} motion={v.motion} menu={v.menu} group={v.group ? "demo-inbox" : false} disabled={() => props.values.disabled}
            open={i === 0 ? () => $first : undefined} onOpenChange={i === 0 ? (s) => { $first = s } : undefined}
            labels={{ menu: `${m.from}: eylemler` }}>
            <ListRow lead={m.pinned ? pin : mail} title={() => m.from} sub={() => (i === 0 ? props.values.content : m.subject)} trail={m.read ? undefined : <Badge m:color="brand-blue">yeni</Badge>} />
          </SwipeActions>
        </div>
      })}</div>
    }}
    <p class="sc-flow-muted" role="status">{() => $last}</p>
  </div>
}

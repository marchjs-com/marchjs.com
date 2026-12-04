// Showcase stage for NotificationCenter: the bell (or the inline panel) with the Playground options. "Bildirim gönder"
// adds a notification so the bell swing, the badge pop and the slide-in are seen.
import { NotificationCenter, type NotificationItem } from "march/components/social/notification-center";
import { Button } from "march/ui";

export const code = `<NotificationCenter bind:items={$items} onOpen={(n) => go(n)} loadMore={older} />`

type Values = { inline: boolean; filters: boolean; groupBy: boolean; stack: boolean; tools: boolean; preferences: boolean; color: string; motion: boolean }

const now = Date.now()
const START: NotificationItem[] = [
  { id: 1, kind: "like", thread: "p1", actors: [{ name: "Ayşe" }, { name: "Mert" }, { name: "Can" }], text: "fotoğrafını beğendi", time: now - 4 * 60_000 },
  { id: 2, kind: "like", thread: "p1", actors: [{ name: "Ece" }], text: "fotoğrafını beğendi", time: now - 50 * 60_000 },
  { id: 3, kind: "mention", actors: [{ name: "Deniz" }], text: "senden bahsetti", body: "@sen pazar sabahı bisiklet turuna geliyor musun?", time: now - 2 * 3_600_000 },
  { id: 4, kind: "invite", actors: [{ name: "Selin" }], text: "seni “Kitap Kulübü” grubuna davet etti", time: now - 5 * 3_600_000,
    actions: [{ id: "yes", label: "Katıl", done: "Katıldın" }, { id: "no", label: "Reddet", variant: "ghost" }] },
  { id: 5, kind: "follow", actors: [{ name: "Kaan" }], text: "seni takip etmeye başladı", time: now - 26 * 3_600_000, read: true },
  { id: 6, kind: "system", title: "Güvenlik", text: "Yeni bir cihazdan giriş yapıldı.", time: now - 4 * 86_400_000, read: true },
]
const WHO = ["Ayşe", "Mert", "Ece", "Can", "Zeynep"]
const WHAT = [{ kind: "like", text: "gönderini beğendi" }, { kind: "comment", text: "yorum yaptı", body: "Harika olmuş! 👏" }, { kind: "follow", text: "seni takip etmeye başladı" }]

export default function NotificationCenterDemo(props: { values: Values }) {
  let $items = START
  let $prefs = {}
  const push = (): void => {
    const w = WHAT[Math.floor(Math.random() * WHAT.length)]!
    $items = [{ id: Date.now(), kind: w.kind, actors: [{ name: WHO[Math.floor(Math.random() * WHO.length)]! }], text: w.text, body: w.body, time: Date.now() }, ...$items]
  }
  return <div class="sc-col" style={{ gap: "0.75rem", width: "100%", alignItems: "center" }}>
    <div class="sc-row" style={{ gap: "0.75rem", alignItems: "center" }}>
      <Button size="sm" data-audit-try on:click={push}>Bildirim gönder</Button>
    </div>
    {() => {
      const v = props.values
      const ui = <NotificationCenter bind:items={$items} inline={v.inline} filters={v.filters ? undefined : false} groupBy={v.groupBy ? "day" : false} stack={v.stack}
        tools={v.tools ? undefined : false} preferences={v.preferences ? () => $prefs : false} setPreferences={(p) => $prefs = p}
        color={v.color === "primary" ? undefined : v.color as "brand-purple"} motion={v.motion} />
      return v.inline ? <div style={{ width: "100%", maxWidth: "26rem", height: "30rem" }}>{ui}</div> : ui
    }}
  </div>
}

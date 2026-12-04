// Showcase stage for LivePlayer: the site's 12-second clip played as a live window (live forced on), a viewer count
// that wanders every few seconds and a chat that fills by itself. Pause or seek back and "Canlıya dön" appears; the
// chat button hides the chat. Every option reaches a prop.
import { LivePlayer } from "march/components/video/live-player"
import type { ChatMessage } from "march/components/composite/chat-thread"
import { signal, onCleanup } from "march"
import { CLIP } from "../data.ts"

export const code = `<LivePlayer src="/live/konser.m3u8" title="Gece konseri" viewers={$watching}
  messages={$chat} onSend={(text) => send(text)} bind:chat={$chatOpen} />`

const LINES = ["Selam herkese!", "Ses çok net 👏", "İzmir'den izliyorum", "Bu parça harika", "Tekrar çalın!", "🔥🔥🔥"]
const NAMES = ["Ayşe", "Mert", "Ece", "Kaan", "Selin"]

export interface LivePlayerValues { live: boolean; viewers: boolean; chat: boolean; composer: boolean; badge: boolean; goLive: boolean; behindAt: number; motion: boolean }

export default function LivePlayerDemo(props: { values: LivePlayerValues }) {
  const watching = signal(1240)
  const chat = signal<ChatMessage[]>([{ id: "0", text: "Yayın başladı!", time: Date.now(), senderName: "HADİ" }])
  let n = 1
  // a lively room: the count wanders and someone writes every three seconds
  const timer = setInterval(() => {
    watching.set(Math.max(900, watching() + Math.round((Math.random() - 0.4) * 60)))
    chat.set([...chat(), { id: String(n++), text: LINES[n % LINES.length]!, time: Date.now(), senderName: NAMES[n % NAMES.length]! }].slice(-40))
  }, 3000)
  onCleanup(() => clearInterval(timer))
  const send = (text: string) => chat.set([...chat(), { id: String(n++), text, time: Date.now(), mine: true }])
  return <div class="sc-col" style={{ width: "100%" }}>
    {() => {
      const v = props.values
      return <LivePlayer src={CLIP} title="Gece konseri" live={v.live} viewers={v.viewers ? watching : null} messages={v.chat ? chat : undefined} onSend={v.chat && v.composer ? send : undefined}
        behindAt={v.behindAt} player={{ muted: true, loop: true }} motion={v.motion} parts={{ badge: v.badge, goLive: v.goLive }} />
    }}
  </div>
}

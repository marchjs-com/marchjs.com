// Showcase stage for ListenTogether: open this page in a second tab and press play in either one: both play together
// (BroadcastChannel, march/av/sync). Inside this page a simulated second listener ("Deniz") joins the same room: its
// own stand-in player follows yours; "Geri düşür" pushes it 250 ms behind and the status shows the rate nudge pulling
// it back; "Tepki gönder" makes it react.
import { ListenTogether } from "march/components/player/listen-together"
import { PlayButton } from "march/components/player/play-button"
import { TimeDisplay } from "march/components/player/time-display"
import { Seekbar } from "march/components/player/seekbar"
import { Button } from "march/components/actions/button"
import { mediaPlayer } from "march/av"
import { listenTogether, type ListenTogether as Room } from "march/av/sync"
import { untrack, onCleanup } from "march"

export const code = `<ListenTogether player={player} room="cuma-listesi" name="Ada" />
<ListenTogether player={player} room={roomFromUrl() ?? "lobi"} transport="wss://ornek.test/canli" reactions={["🔥", "💃", "😂"]} />`

type V = { name: string; host: boolean; hostControls: boolean; reactions: string; status: boolean; invite: boolean; max: number; sim: boolean; motion: boolean }

const ITEM = { id: "birlikte", src: "demo:birlikte", title: "Birlikte söyle", artist: "March", duration: 180 }
const REACTIONS: Record<string, readonly string[] | false | undefined> = { quick: undefined, party: ["🔥", "💃", "🎉", "🙌", "😂"], off: false }

export default function ListenTogetherDemo(props: { values: V }) {
  const player = mediaPlayer(ITEM, { duration: 180, manager: false })
  // the simulated listener: a second stand-in player in the same room (the room's channel also reaches this page)
  const simPlayer = mediaPlayer(null, { duration: 180, manager: false })
  let $sim: Room | null = null
  const startSim = (on: boolean) => {
    untrack(() => { $sim?.dispose(); $sim = on ? listenTogether(simPlayer, { room: "marchjs-vitrin", name: "Deniz (simülasyon)", presence: false }) : null })
  }
  onCleanup(() => untrack(() => $sim?.dispose()))
  const lag = () => { simPlayer.seek(Math.max(0, simPlayer.time() - 0.25)) }
  const react = () => { $sim?.react(["🎉", "🔥", "😍", "👏"][Math.floor(Math.random() * 4)]!) }
  return <div class="sc-col" sx={{ gap: 3 }}>
    <div class="sc-row" sx={{ gap: 3 }}>
      <PlayButton player={player} size="sm" />
      <TimeDisplay player={player} size="sm" />
      <Seekbar player={player} sx={{ flex: "grow" }} />
    </div>
    {() => {
      const v = props.values
      untrack(() => { if (!!$sim !== v.sim) startSim(v.sim) })
      return <ListenTogether player={player} room="marchjs-vitrin" name={v.name} host={v.host} hostControls={v.hostControls}
        reactions={REACTIONS[v.reactions]} status={v.status} invite={v.invite} max={v.max} motion={v.motion} />
    }}
    {() => ($sim ? <div class="sc-row" sx={{ flex: ["row", "wrap"], gap: 2 }}>
      <small>Deniz (simülasyon):</small>
      <TimeDisplay player={simPlayer} size="sm" toggle={false} />
      <small>{() => { const s = $sim!.status(); return s === "in-sync" ? "eşzamanlı" : s === "drifting" ? `${$sim!.drift()} ms, hız ${simPlayer.rate().toFixed(3)}×` : s }}</small>
      <Button size="sm" variant="ghost" on:click={lag}>Geri düşür (−250 ms)</Button>
      <Button size="sm" variant="ghost" on:click={react}>Tepki gönder</Button>
    </div> : <small>Bu sayfayı ikinci bir sekmede açın: iki sekme birlikte çalar.</small>)}
  </div>
}

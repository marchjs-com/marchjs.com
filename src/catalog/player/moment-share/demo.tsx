// Showcase stage for MomentShare: a stand-in player (march/av, no element: time runs by itself). Press play, then
// "Anı paylaş": the panel takes the player's time, the link carries #t=. The second row is the other half: paste a
// shared link and seekToMoment() jumps the player there.
import { MomentShare, seekToMoment } from "march/components/player/moment-share"
import { PlayButton } from "march/components/player/play-button"
import { TimeDisplay } from "march/components/player/time-display"
import { TextInput } from "march/components/forms/text-input"
import { Button } from "march/components/actions/button"
import { mediaPlayer } from "march/av"

export const code = `<MomentShare player={player} />
<MomentShare time={83} url="https://ornek.test/bolum/4" inline pick={false} />
seekToMoment(player)   // sayfa açılırken: "#t=1:23" → 83. saniyeye git`

type V = { inline: boolean; startAt: boolean; pick: boolean; copy: boolean; native: boolean; qr: boolean; label: string; placement: string; motion: boolean }

// the QR slot: a placeholder drawn from the link (bring your own QR library to the qr prop)
const QrSlot = (props: { url: string }) => {
  const cells = Array.from({ length: 49 }, (_, i) => (props.url.charCodeAt(i % props.url.length) * (i + 7)) % 3 === 0)
  return <div sx={{ flex: ["col", "center"], gap: 1 }}>
    <svg viewBox="0 0 7 7" width="84" height="84" aria-hidden="true">{cells.map((on, i) => (on ? <rect x={i % 7} y={Math.floor(i / 7)} width="1" height="1" fill="currentColor" /> : null))}</svg>
    <small>QR yeri (qr prop)</small>
  </div>
}

export default function MomentShareDemo(props: { values: V }) {
  const player = mediaPlayer({ src: "demo:uskudar", title: "Üsküdar'a Gider İken" }, { duration: 245, manager: false })
  let $link = "https://ornek.test/dinle#t=2:05"
  let $went = ""
  return <div class="sc-col">
    <div class="sc-row" sx={{ gap: 3 }}>
      <PlayButton player={player} size="sm" />
      <TimeDisplay player={player} size="sm" />
      {() => {
        const v = props.values
        return <MomentShare player={player} url="https://ornek.test/dinle" inline={v.inline} startAt={v.startAt} pick={v.pick} copy={v.copy}
          native={v.native} qr={v.qr ? (url: string) => <QrSlot url={url} /> : undefined} trigger={v.label} placement={v.placement as "bottom-start"}
          motion={v.motion} title="Üsküdar'a Gider İken" />
      }}
    </div>
    <div class="sc-row" sx={{ gap: 2 }}>
      <TextInput bind:value={$link} aria-label="Paylaşılan bağlantı" sx={{ flex: "grow" }} />
      <Button size="sm" on:click={() => { const s = seekToMoment(player, $link); $went = s == null ? "Bağlantıda an yok" : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")} anına gidildi` }}>Bu bağlantıyla aç</Button>
    </div>
    {() => ($went ? <small>{$went}</small> : null)}
  </div>
}

// Showcase stage for TimeDisplay: a stand-in player (march/av, no element: time runs by itself) drives the clock; the
// first display takes every option (mode, tap to switch, size, hours, separator, live), the second reads the player
// as it is. Press play and tap the clock.
import { TimeDisplay } from "march/components/player/time-display"
import { PlayButton } from "march/components/player/play-button"
import { mediaPlayer } from "march/av"

export const code = `<TimeDisplay player={player} />
<TimeDisplay time={$t} duration={245} mode="remaining" toggle={false} />
<TimeDisplay player={player} bind:mode={$mode} modes={["total", "remaining"]} />`

type V = { mode: string; toggle: boolean; size: string; hours: boolean; separator: string; live: boolean }

export default function TimeDisplayDemo(props: { values: V }) {
  const player = mediaPlayer({ src: "demo:uskudar", title: "Üsküdar'a Gider İken" }, { duration: 245 })
  return <div class="sc-col">
    <div class="sc-row" sx={{ gap: 3 }}>
      <PlayButton player={player} />
      {() => {
        const v = props.values
        return <TimeDisplay time={player.time} duration={player.duration} live={v.live} mode={v.mode as "total"} toggle={v.toggle}
          size={v.size as "md"} hours={v.hours} separator={v.separator} />
      }}
    </div>
    <div class="sc-row">
      <small>Oynatıcıdan:</small>
      <TimeDisplay player={player} mode="both" size="sm" />
    </div>
  </div>
}

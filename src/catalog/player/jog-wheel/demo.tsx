// Showcase stage for JogWheel: a deck on a stand-in player (21 s). Play it and the platter turns like a record;
// grab it to scrub (the player pauses while held), flick it and it coasts on. Every option goes to the wheel; the
// line under it reads the player's time.
import { JogWheel } from "march/components/player/jog-wheel";
import { IconButton } from "march/components/actions/icon-button";
import { Picture } from "march/components/media/picture";
import { appUrl } from "march/base";
import { play, pause } from "march/icons";
import type { ColorToken } from "march/theme";
import { standInPlayer, clock } from "../../media/stand-in-player.ts";

export const code = `<JogWheel player={player} secondsPerTurn={4} label="Sar" />
<JogWheel bind:value={$t} duration={245} size="lg" center={<Picture src={cover} alt="" />} />
<JogWheel player={player} spin={false} detents={12} secondsPerTurn={1} format={(s) => s.toFixed(2)} />`

type V = { size: string; secondsPerTurn: number; detents: number; spin: boolean; grooves: boolean; center: string; color: string; label: string }

export default function JogWheelDemo(props: { values: V }) {
  const player = standInPlayer(21, 3)
  type P = NonNullable<Parameters<typeof JogWheel>[0]["player"]>
  return <div class="sc-col">
    {() => {
      const v = { ...props.values }
      const center = v.center === "cover" ? <Picture src={appUrl("media/cover-4.jpg")} alt="" fit="cover" /> : v.center === "none" ? false : undefined
      return <div class="sc-row sc-row-center" sx={{ gap: 5, p: 3 }}>
        <JogWheel player={player as unknown as P} size={v.size as "md"} secondsPerTurn={v.secondsPerTurn} detents={v.detents} spin={v.spin} grooves={v.grooves}
          center={center} color={(v.color || undefined) as ColorToken | undefined} label={v.label || "Sar"} />
        <IconButton icon={() => (player.playing() ? pause : play)} label={() => (player.playing() ? "Duraklat" : "Çal")} pressed={() => player.playing()} variant="solid" shape="round" size="lg" on:click={() => void player.toggle()} />
      </div>
    }}
    <span class="sc-demo-call">{() => `Oynatıcı ${clock(player.time())} / 0:21 · bir tur ${props.values.secondsPerTurn} sn — sürükle, fırlat; ok tuşları bir çentik, Page bir tur.`}</span>
  </div>
}
